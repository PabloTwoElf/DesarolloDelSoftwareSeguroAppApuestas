# ClickLoker — Sistema B · Plataforma de Integración Segura

> Sistema de tracking de click-events construido como **Sistema B** dentro de una
> Plataforma de Integración Segura multi-sistema, desarrollado para el curso de
> Desarrollo de Software Seguro (UDLA).

## Repositorios de la plataforma

| Sistema | Repositorio | Rol |
|---------|-------------|-----|
| **Sistema A** — Activity Monitor | [Vik-tor39/activity-monitor](https://github.com/Vik-tor39/activity-monitor.git) | Produce y envía datos encriptados a Sistema B |
| **Sistema B** — ClickLoker *(este repo)* | — | Recibe, desencripta y persiste eventos |
| **Infraestructura Central** | [Vik-tor39/infraestructura-central](https://github.com/Vik-tor39/infraestructura-central.git) | Keycloak (OIDC/SSO), OpenLDAP, HashiCorp Vault (KMS) |

---

## Descripción

**ClickLoker** captura eventos de clic del navegador, los agrega en lotes y los
persiste en Supabase (PostgreSQL con Row-Level Security). Tras su refactorización,
delega toda la responsabilidad de identidad y gestión de secretos a la
infraestructura central compartida:

- **Autenticación/SSO** → Keycloak (infraestructura central, realm `plataforma-integrada`)
- **Cifrado en tránsito** → HashiCorp Vault — motor Transit (infraestructura central)
- **Caché** → Redis (local, dentro de este compose)
- **Persistencia** → Supabase (PostgreSQL + RLS)

---

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | React 18 · Vite · Tailwind CSS · keycloak-js |
| Backend | Node.js 18 · Express · Zod · express-rate-limit |
| Base de datos | Supabase (PostgreSQL) con RLS |
| Caché | Redis 7 (AOF habilitado) |
| Identidad | Keycloak — infraestructura central |
| KMS | HashiCorp Vault Transit — infraestructura central |
| Orquestación | Docker · Docker Compose |

---

## Prerequisitos

Antes de levantar este sistema, la **infraestructura central** debe estar corriendo
y accesible en red:

```
Keycloak  → http://<IP-CENTRAL>:8080
OpenLDAP  → ldap://<IP-CENTRAL>:389
Vault     → http://<IP-CENTRAL>:8200
```

Clona y sigue las instrucciones de
[infraestructura-central](https://github.com/Vik-tor39/infraestructura-central.git)
para levantarla primero.

---

## Configuración inicial

### 1. Variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con los valores reales:

```dotenv
# ── Supabase ──────────────────────────────────────────────
SUPABASE_URL=https://<proyecto>.supabase.co
SUPABASE_KEY=<anon-key>

# ── Keycloak (infraestructura central) ────────────────────
KEYCLOAK_URL=http://<IP-CENTRAL>:8080
KEYCLOAK_REALM=plataforma-integrada

# ── Vault / KMS (infraestructura central) ─────────────────
VAULT_ADDR=http://<IP-CENTRAL>:8200
VAULT_TOKEN=<vault-root-token>
VAULT_TRANSIT_KEY=clickloker-key

# ── Redis (local) ─────────────────────────────────────────
REDIS_HOST=redis
REDIS_PORT=6379

# ── Auth local (registro/login legacy) ────────────────────
JWT_SECRET=<secreto-jwt>
REFRESH_SECRET=<secreto-refresh>

# ── CORS ──────────────────────────────────────────────────
FRONTEND_ORIGIN=http://localhost:5173
```

### 2. Esquema de base de datos

Ejecuta el contenido de `schema.sql` en el **SQL Editor de Supabase**.
Crea las tablas `users` y `click_events` con RLS habilitado.

### 3. Llave Transit en Vault

Antes del primer arranque, habilita el motor Transit y crea la llave
(desde la máquina donde corre Vault o vía la CLI local apuntando a `VAULT_ADDR`):

```bash
vault secrets enable transit
vault write -f transit/keys/clickloker-key
```

### 4. Build-args del frontend

El `docker-compose.yml` pasa las coordenadas de Keycloak como build-args.
Si tu realm o client-id cambian, actualiza el bloque `args` del servicio
`frontend` antes de construir:

```yaml
args:
  VITE_KEYCLOAK_URL: http://<IP-CENTRAL>:8080
  VITE_KEYCLOAK_REALM: plataforma-integrada
  VITE_KEYCLOAK_CLIENT_ID: sistema-b
  VITE_API_URL: http://localhost:3000/api
```

---

## Levantar el sistema

```bash
# Primera vez — construir imágenes y arrancar
docker compose up --build

# Arranques posteriores
docker compose up

# Detener y limpiar
docker compose down
```

Servicios locales una vez levantado:

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000/api/health |
| Redis | localhost:6379 (interno al compose) |

---

## Arquitectura

```
 Browser
   │  keycloak-js (OIDC)          ┌───────────────────────────┐
   │◄─────────────────────────────┤  Infraestructura Central  │
   │  Authorization: Bearer JWT   │  Keycloak  :8080          │
   ▼                              │  OpenLDAP  :389           │
 ┌──────────┐  POST /api/*        │  Vault     :8200          │
 │ Frontend │────────────────────►└───────────────────────────┘
 │  React   │                              ▲
 └──────────┘                             │ Transit encrypt/decrypt
                                          │
 ┌─────────────────────────────────────────────────────────┐
 │                    Backend  :3000                        │
 │                                                         │
 │  Routes → Controllers → Services → Repositories         │
 │                              ↘ encryptionService        │
 │                                  → Vault Transit        │
 │                                                         │
 │  Middleware: rateLimiter · verifyToken · validateSchema  │
 └───────────────────┬─────────────────────────────────────┘
                     │
          ┌──────────┴──────────┐
          │                     │
     ┌────▼────┐          ┌─────▼──────┐
     │ Supabase│          │   Redis    │
     │ (RLS)   │          │ (caché)    │
     └─────────┘          └────────────┘
```

### Flujo de autenticación (Keycloak SSO)

1. `keycloak-js` en `AuthContext.jsx` redirige al usuario a Keycloak login.
2. Keycloak emite un **JWT RS256** con `realm_access.roles`.
3. El frontend adjunta `Authorization: Bearer <token>` en cada llamada.
4. `middleware/auth.js` valida el token vía el **JWKS endpoint** de Keycloak.
5. `req.user` queda poblado con `{ sub, email, rol }`.

### Flujo de integración (Sistema A → Sistema B)

1. Sistema A obtiene un JWT válido de Keycloak (mismo realm).
2. Sistema A cifra su payload con la llave Transit de Vault (`clickloker-key`).
3. Sistema A envía `POST /api/integration/receive` con el ciphertext.
4. Sistema B valida el JWT, desencripta con Vault y persiste/retorna los datos.

---

## Estructura del repositorio

```
.
├── backend/
│   ├── src/
│   │   ├── config/          redis.js · supabase.js · vault.js
│   │   ├── middleware/       auth.js · validation.js · errorHandler.js
│   │   ├── repositories/     UserRepository.js · ClickLokerRepository.js
│   │   ├── services/         AuthService.js · ClickLokerService.js · encryptionService.js
│   │   ├── controllers/      authController.js · clicklokerController.js · integrationController.js
│   │   ├── routes/           auth.js · clickloker.js · integration.js
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/Auth/  LoginPage · RegisterPage · ProtectedRoute
│   │   ├── context/          AuthContext.jsx  (keycloak-js)
│   │   ├── hooks/            useClickLoker.js (Observer)
│   │   ├── services/         authApi.js · clicklokerApi.js
│   │   └── App.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docs/
│   ├── patrones.md           Patrones de diseño aplicados
│   └── clickloker.md         Cómo funciona el tracking
├── schema.sql                DDL para Supabase
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## API

Todos los endpoints pasan por **rate limiting** (100 req/hora/IP).

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| `GET` | `/api/health` | — | Liveness check |
| `POST` | `/api/auth/registro` | — | Registro local (legacy) |
| `POST` | `/api/auth/login` | — | Login local (legacy) |
| `POST` | `/api/auth/refresh` | — | Refresh token local |
| `POST` | `/api/clickloker/batch` | JWT Keycloak | Ingestar lote de eventos |
| `GET` | `/api/clickloker/stats` | JWT Keycloak + rol admin | Estadísticas agregadas |
| `POST` | `/api/integration/receive` | JWT Keycloak | Recibir payload cifrado de Sistema A |

### `POST /api/integration/receive`

```json
// Request
{ "payload": "vault:v1:AAAA..." }

// Response 200
{
  "ok": true,
  "data": { ... },
  "processed_at": "2025-05-24T00:00:00.000Z",
  "received_by": "usuario@ejemplo.com"
}
```

---

## Patrones de diseño aplicados

| Patrón | Ubicación | Propósito |
|--------|-----------|-----------|
| **Repository** | `repositories/` | Aísla acceso a Supabase; intercambiable sin tocar servicios |
| **Service Layer** | `services/` | Lógica de negocio desacoplada de HTTP |
| **Dependency Injection** | `routes/` (wiring) | Constructores reciben dependencias; facilita mocking |
| **Singleton** | `config/redis.js`, `config/vault.js` | Una sola conexión Redis / cliente Vault compartidos |
| **Observer** | `hooks/useClickLoker.js` | Listener global de clics con buffer/flush |
| **Middleware / Decorator** | `middleware/` | Pipeline de auth · validación · manejo de errores |
| **MVC** | routes · controllers · repositories | Separación clara modelo / vista / controlador |

---

## Desarrollo local (sin Docker)

```bash
# Backend
cd backend
npm install
npm run dev        # hot-reload con node --watch

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev        # Vite en :5173 — proxy /api → :3000
```

---

## Documentación adicional

- [`docs/patrones.md`](docs/patrones.md) — Explicación detallada de cada patrón con fragmentos de código
- [`docs/clickloker.md`](docs/clickloker.md) — Mecánica del tracking (buffer, flush, eventos)
- [`REFACTORING.md`](REFACTORING.md) — Historial de cambios de la refactorización
