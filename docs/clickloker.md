# ClickLoker

Sistema de tracking de clicks del usuario. El hook `useClickLoker` escucha todos los clicks de la app, bufferea los eventos y los envía al backend en lotes.

## Qué trackea
Cada click sobre un elemento con atributo `data-ck` registra:
- `element`: valor del `data-ck`
- `path`: ruta actual (`location.pathname`)
- `x`, `y`: coordenadas del click
- `ts`: timestamp ISO
- `user_id`: derivado del JWT en el backend

## Buffer
- Máx **10 eventos** o cada **5 segundos** → flush a `POST /api/clickloker/batch`.
- Si no hay JWT, los clicks se descartan (no se trackean usuarios anónimos).

## Cómo agregar tracking a un elemento

```jsx
<button data-ck="login-submit" onClick={...}>Entrar</button>
<a href="/perfil" data-ck="nav-perfil">Perfil</a>
```

Convención de nombres: `kebab-case`, prefijo por sección (`nav-`, `form-`, `cta-`).

## Endpoint de stats

`GET /api/clickloker/stats` (JWT + rol admin)

Respuesta:
```json
{
  "total": 1234,
  "porElemento": [
    { "element": "login-submit", "count": 42 },
    { "element": "nav-perfil", "count": 31 }
  ]
}
```
