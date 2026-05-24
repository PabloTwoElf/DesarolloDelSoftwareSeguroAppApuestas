# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**ClickLoker** — Sistema B dentro de la Plataforma de Integración Segura. Aplicación full-stack para tracking de click-events, construida como proyecto del curso de Desarrollo de Software Seguro. El stack usa **Keycloak** (OIDC/OAuth2) centralizado para identidad, **Supabase** (PostgreSQL + RLS) para persistencia, **Redis** para caché, **HashiCorp Vault** (Transit engine) como KMS centralizado, y Docker Compose para orquestación local.

> **Infraestructura central (compartida con Sistema A)**
>
> | Servicio | URL | Notas |
> |----------|-----|-------|
> | Keycloak | `http://<IP-CENTRAL>:8080` | Reemplaza `<IP-CENTRAL>` en `.env` |
> | OpenLDAP | `ldap://<IP-CENTRAL>:389`  | — |
> | Vault    | `http://<IP-CENTRAL>:8200` | Motor Transit habilitado |

## Commands

### Docker (primary workflow)
```bash
docker compose up --build     # Build and start all services (backend, frontend, redis)
docker compose up             # Start existing containers
docker compose down           # Stop and clean up
```

> **Nota**: Keycloak ya no corre localmente. El `docker-compose.yml` solo levanta
> `backend`, `frontend` y `redis`. Asegúrate de que la máquina central esté
> accesible antes de arrancar los contenedores.

### Backend (standalone dev)
```bash
cd backend
npm install
npm run dev        # node --watch src/index.js (hot reload)
npm start          # node src/index.js (production)
```

### Frontend (standalone dev)
```bash
cd frontend
npm install
npm run dev        # Vite dev server on :5173, proxies /api → :3000
npm run build      # Production build → dist/
npm run preview    # Serve the production build locally
```

**No test runner or linter is configured.** This is intentional — the project focuses on architecture and design patterns, not testing tooling.

## Architecture

The project follows a strict layered architecture enforced by constructor-based dependency injection:

```
Routes → Controllers → Services → Repositories → Supabase/Redis
                              ↘ encryptionService → Vault (KMS)
```

Wiring (injecting dependencies) happens in the **route files** (`backend/src/routes/`), not in the services or controllers themselves. When adding a new feature, follow this chain.

### Backend Layer Responsibilities

| Layer | Location | Responsibility |
|---|---|---|
| Routes | `src/routes/` | Wire DI, register middleware, map HTTP paths |
| Controllers | `src/controllers/` | Parse req/res, call services, format responses |
| Services | `src/services/` | Business logic (pure, no HTTP context) |
| Repositories | `src/repositories/` | All Supabase queries — swap-safe data access |
| Middleware | `src/middleware/` | auth (JWT), validation (Zod), error handler |
| Config | `src/config/` | Singleton Redis client, Supabase client, **Vault client** |

### Authentication Flow

1. Frontend initializes `keycloak-js` in `AuthContext.jsx` — redirects unauthenticated users to Keycloak login (infraestructura central).
2. After login, Keycloak issues an **RS256 JWT** with `realm_access.roles`.
3. Frontend attaches `Authorization: Bearer <token>` to every API call.
4. Backend `middleware/auth.js` validates the token via **Keycloak's JWKS endpoint** (`jwks-rsa`).
5. `req.user` is populated with `{ sub, email, rol }` — `rol` is `'admin'` if `realm_access.roles` contains `'admin'`, otherwise `'user'`.
6. `requireAdmin` middleware gates the stats endpoint.

The local JWT/refresh flow (`AuthService.js` with bcrypt) is a **separate, legacy path** used for `/api/auth/registro` and `/api/auth/login` — not for Keycloak SSO sessions.

### Vault / KMS Integration

- **Config**: `src/config/vault.js` — Singleton que crea el cliente `node-vault` usando `VAULT_ADDR` y `VAULT_TOKEN`.
- **Service**: `src/services/encryptionService.js` — Expone `encrypt(payload)` y `decrypt(ciphertext)` usando el motor **Transit** de Vault.
  - `encrypt`: `JSON.stringify` → base64 → `POST transit/encrypt/<key>` → ciphertext
  - `decrypt`: `POST transit/decrypt/<key>` → base64 → `JSON.parse` → objeto
- La llave Transit se configura en `VAULT_TRANSIT_KEY` (default: `clickloker-key`).
- El motor Transit debe estar **habilitado en Vault** antes de arrancar el backend:
  ```bash
  vault secrets enable transit
  vault write -f transit/keys/clickloker-key
  ```

### Integration Endpoint (Sistema A)

`POST /api/integration/receive` — permite que Sistema A envíe datos encriptados a ClickLoker.

- Requiere `Authorization: Bearer <JWT Keycloak válido>`
- Body: `{ "payload": "<vault:v1:...ciphertext...>" }`
- Desencripta el payload con Vault Transit y responde con los datos procesados
- Respuesta: `{ ok: true, data: {...}, processed_at: "ISO8601", received_by: "email" }`

### Click Tracking (Observer Pattern)

`frontend/src/hooks/useClickLoker.js` attaches a global `document` click listener. Events accumulate in a `useRef` buffer and are flushed:
- When the buffer hits **10 events**, or
- Every **5 seconds** (interval timer), or
- On `beforeunload`.

Flushes send a `POST /api/clickloker/batch` with up to 200 events. Unauthenticated users' clicks are silently discarded.

### Database

`schema.sql` must be run manually in Supabase SQL Editor. It creates:
- `users(id, email, password_hash, nombre, rol, created_at)`
- `click_events(id, user_id, element, path, x, y, ts)` — FK → users with cascade delete
- Row-Level Security policies (users see only their own data; admins see all)

### Service Ports

| Service | Port | Notes |
|---|---|---|
| Frontend | 5173 (dev) / 80 (nginx) | Vite dev proxy or nginx SPA routing |
| Backend | 3000 | Express API |
| Redis | 6379 | AOF persistence enabled |
| Keycloak | `<IP-CENTRAL>:8080` | Infraestructura central (no local) |
| Vault | `<IP-CENTRAL>:8200` | Infraestructura central (no local) |

## Key Configuration

All secrets and service URLs live in **`.env`** at the repo root (mounted into containers). Critical variables:

```
SUPABASE_URL / SUPABASE_KEY   — Supabase project credentials
KEYCLOAK_URL                  — http://<IP-CENTRAL>:8080  (infraestructura central)
KEYCLOAK_REALM                — SSeguroRealm
VAULT_ADDR                    — http://<IP-CENTRAL>:8200  (infraestructura central)
VAULT_TOKEN                   — vault_root_token
VAULT_TRANSIT_KEY             — clickloker-key  (nombre de la llave en Transit)
REDIS_HOST / REDIS_PORT       — redis / 6379
JWT_SECRET / REFRESH_SECRET   — For local auth flow (not Keycloak)
FRONTEND_ORIGIN               — CORS allowed origin
```

The frontend reads Keycloak settings via `VITE_KEYCLOAK_URL` build-arg in `docker-compose.yml`
(realm, clientId are also build-args) — update the `args` block if the realm or client changes.

## Design Patterns (documented in `docs/patrones.md`)

The codebase deliberately demonstrates these patterns for the course:
- **Repository** — all DB calls in `repositories/`; swap Supabase without touching services
- **Service Layer** — business logic decoupled from HTTP
- **Dependency Injection** — constructor-based; wired in route files
- **Singleton** — `RedisClient.getInstance()` for shared Redis; `getVaultClient()` for Vault
- **Observer** — frontend click listener with buffer/flush
- **Middleware/Decorator** — composable Express middleware chain
- **MVC** — backend routes/controllers/repositories mapping to model/view/controller

## API Surface

```
GET  /api/health                    → { ok, ts }
POST /api/auth/registro             → { user, token, refreshToken }
POST /api/auth/login                → { user, token, refreshToken }
POST /api/auth/refresh              → { user, token, refreshToken }
POST /api/clickloker/batch          → { inserted: count }            [requires Keycloak JWT]
GET  /api/clickloker/stats          → { total, porElemento }         [requires admin role]
POST /api/integration/receive       → { ok, data, processed_at, ... } [requires Keycloak JWT — Sistema A]
```

All routes pass through rate limiting (100 req/hour/IP). Auth and clickloker routes run `validateSchema(zodSchema)` middleware before the controller.
