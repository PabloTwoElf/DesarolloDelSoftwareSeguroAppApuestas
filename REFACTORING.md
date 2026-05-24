# Plan de Refactorización — ClickLoker (Sistema B)

## Contexto
ClickLoker se integra como Sistema B dentro de una Plataforma de 
Integración Segura. La infraestructura de identidad y KMS corre de 
forma centralizada en una máquina externa y es compartida con Sistema A.

## Infraestructura central disponible
| Servicio   | URL                              |
|------------|----------------------------------|
| Keycloak   | http://<IP-CENTRAL>:8080         |
| OpenLDAP   | ldap://<IP-CENTRAL>:389          |
| Vault      | http://<IP-CENTRAL>:8200         |

## Cambios requeridos

### 1. docker-compose.yml
- Eliminar el servicio `keycloak` del compose de ClickLoker
- Mantener únicamente `backend`, `frontend` y `redis`
- Actualizar las variables de entorno que apuntaban a Keycloak 
  local para que apunten a la IP de la infraestructura central

### 2. Variables de entorno (.env)
- Actualizar `KEYCLOAK_URL` de `http://keycloak:8080` 
  a `http://<IP-CENTRAL>:8080`
- Agregar `VAULT_ADDR=http://<IP-CENTRAL>:8200`
- Agregar `VAULT_TOKEN=vault_root_token`

### 3. Frontend (keycloak.js)
- Actualizar la URL de Keycloak para apuntar 
  a la infraestructura central

### 4. Integración con Vault (KMS) — nuevo
- Crear `backend/src/config/vault.js` 
  — cliente Vault usando node-vault
- Crear `backend/src/services/encryptionService.js`
  — métodos encrypt(payload) y decrypt(payload)
  — solicita llave a Vault antes de cada operación
- Modificar el endpoint que Sistema A consumirá 
  para que desencripte el payload recibido antes de procesarlo

### 5. Endpoint para Sistema A — nuevo
- Exponer un nuevo endpoint en el backend:
  POST /api/integration/receive
  — requiere JWT válido de Keycloak
  — espera payload encriptado
  — desencripta via Vault antes de procesar
  — responde con los datos procesados

### 6. CLAUDE.md
- Actualizar al finalizar todos los cambios anteriores
- Reflejar la nueva arquitectura, las nuevas variables 
  de entorno y el nuevo endpoint de integración