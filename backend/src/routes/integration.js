import { Router } from 'express';
import { IntegrationController } from '../controllers/integrationController.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// DI: instanciar el controller aquí, en la capa de rutas
const controller = new IntegrationController();

/**
 * POST /api/integration/receive
 *
 * Endpoint para Sistema A.
 * Requiere Bearer JWT válido de Keycloak.
 * Body: { payload: "<vault ciphertext>" }
 */
router.post('/receive', verifyToken, (req, res, next) =>
  controller.receive(req, res, next)
);

export default router;
