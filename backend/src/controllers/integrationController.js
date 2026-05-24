import { decrypt } from '../services/encryptionService.js';

/**
 * IntegrationController — maneja las peticiones entrantes de Sistema A.
 *
 * Endpoint expuesto: POST /api/integration/receive
 *  - Requiere JWT válido de Keycloak (middleware verifyToken aplicado en la ruta)
 *  - Espera body: { payload: "<ciphertext vault:v1:...>" }
 *  - Desencripta via Vault Transit antes de procesar
 *  - Responde con los datos desencriptados y metadatos de la recepción
 */
export class IntegrationController {
  /**
   * Recibe un payload encriptado de Sistema A, lo desencripta con Vault
   * y devuelve los datos procesados.
   */
  async receive(req, res, next) {
    try {
      const { payload } = req.body;

      if (!payload || typeof payload !== 'string') {
        return res.status(400).json({
          error: 'Campo "payload" requerido (ciphertext string)',
        });
      }

      const data = await decrypt(payload);

      return res.status(200).json({
        ok: true,
        data,
        processed_at: new Date().toISOString(),
        received_by: req.user?.email || req.user?.id,
      });
    } catch (err) {
      next(err);
    }
  }
}
