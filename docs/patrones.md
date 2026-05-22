# Patrones de diseño aplicados

## 1. Repository Pattern
Aísla el acceso a datos. El servicio nunca habla con Supabase directamente.

`backend/src/repositories/UserRepository.js`:
```js
class UserRepository {
  constructor(supabase) { this.db = supabase; }
  async findByEmail(email) { /* ... */ }
}
```

**Beneficio**: cambiar Supabase por Postgres directo solo toca el repo.

## 2. Service Layer
Lógica de negocio independiente de HTTP.

`backend/src/services/AuthService.js`:
```js
class AuthService {
  constructor(userRepo) { this.userRepo = userRepo; }
  async login(email, password) { /* hash, jwt */ }
}
```

## 3. Dependency Injection
Los servicios reciben sus repos por constructor; el wiring vive en `routes/`.

```js
const userRepo = new UserRepository(supabase);
const authService = new AuthService(userRepo);
```

Permite testear pasando mocks.

## 4. Singleton — RedisClient
Una sola conexión Redis compartida.

`backend/src/config/redis.js`:
```js
class RedisClient {
  static instance;
  static getInstance() {
    if (!RedisClient.instance) RedisClient.instance = createClient(...);
    return RedisClient.instance;
  }
}
```

## 5. Middleware / Decorator
Express compone middlewares como decoradores que envuelven el handler.

`backend/src/routes/clickloker.js`:
```js
router.get('/stats', verifyToken, requireAdmin, controller.getStats);
```

`verifyToken` y `requireAdmin` decoran el handler con autorización sin tocar su lógica.

## 6. Observer — useClickLoker
Hook React que se suscribe al evento global `click` del DOM. Es un Observer puro: el DOM emite, el hook reacciona, bufferea, y descarga.

```js
document.addEventListener('click', handler, true);
// flush a /api/clickloker/batch cada 10 eventos o 5s
```

## 7. MVC en el backend
- **Model**: repositorios + tablas Supabase.
- **View**: JSON (lo consume React).
- **Controller**: `controllers/*.js` orquesta request → service → response.
