# ClickLoker + Auth

Módulo reutilizable de autenticación JWT + tracking de clicks (ClickLoker) construido sobre React + Vite (frontend) y Node.js + Express (backend) con Supabase (PostgreSQL) y Redis. Arquitectura MVC con Repository Pattern, Service Layer, Dependency Injection, Singleton y Middleware/Decorator.

## Stack
- **Frontend**: React 18, Vite, Tailwind CSS
- **Backend**: Node.js 18, Express, Zod, bcrypt, JWT, express-rate-limit
- **BD**: Supabase (PostgreSQL) con RLS
- **Cache**: Redis 7
- **Contenedor**: Docker + docker-compose

## Setup en 3 pasos

```bash
# 1. Variables de entorno
cp .env.example .env
# editar SUPABASE_URL, SUPABASE_KEY, JWT_SECRET, REFRESH_SECRET

# 2. Crear schema en Supabase (SQL Editor)
#    pegar el contenido de schema.sql

# 3. Levantar
docker compose up --build
```

Frontend: http://localhost:5173 — Backend: http://localhost:3000/api/health

## Estructura

```
.
├── backend/
│   ├── src/
│   │   ├── config/         supabase.js, redis.js (Singleton)
│   │   ├── middleware/     auth.js, validation.js, errorHandler.js
│   │   ├── repositories/   UserRepository.js, ClickLokerRepository.js
│   │   ├── services/       AuthService.js, ClickLokerService.js
│   │   ├── controllers/    authController.js, clicklokerController.js
│   │   ├── routes/         auth.js, clickloker.js
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/Auth/  LoginPage, RegisterPage, ProtectedRoute
│   │   ├── components/       ClickLokerProvider
│   │   ├── context/          AuthContext
│   │   ├── hooks/            useAuth, useClickLoker
│   │   ├── services/         authApi, clicklokerApi
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docs/
│   ├── patrones.md
│   └── clickloker.md
├── schema.sql
├── docker-compose.yml
├── .env.example
└── README.md
```

## Clonar el módulo en otro proyecto

1. Copiar las carpetas `backend/`, `frontend/`, `docs/`, `schema.sql`, `docker-compose.yml`, `.env.example`.
2. Buscar y reemplazar `APP_NAME` en `README.md` y `docker-compose.yml` por el nombre del nuevo proyecto.
3. Ajustar colores en `frontend/src/components/Auth/LoginPage.jsx` y `RegisterPage.jsx`.
4. Definir las rutas protegidas reales en `frontend/src/App.jsx` según el dominio.
5. Añadir atributos `data-ck="nombre-descriptivo"` a cualquier elemento interactivo que se quiera trackear.

## Endpoints

- `POST /api/auth/registro` — body: `{ email, password, nombre, rol? }`
- `POST /api/auth/login` — body: `{ email, password }`
- `POST /api/auth/refresh` — body: `{ refreshToken }`
- `POST /api/clickloker/batch` — JWT — body: `{ events: [...] }`
- `GET  /api/clickloker/stats` — JWT + admin
- `GET  /api/health`

## Documentación

- [docs/patrones.md](docs/patrones.md) — patrones de diseño aplicados
- [docs/clickloker.md](docs/clickloker.md) — cómo funciona el tracking
