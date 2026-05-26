import { Router } from 'express';
import { z } from 'zod';
import { verifyToken } from '../middleware/auth.js';
import { validateSchema } from '../middleware/validation.js';
import { ApuestaService } from '../services/ApuestaService.js';
import { ApuestasController } from '../controllers/apuestasController.js';
import { eventoRepo, apuestaRepo } from './eventos.js';
import { saldoService } from './saldo.js';

const crearSchema = z.object({
  evento_id: z.number().int().positive(),
  monto: z.number().positive().max(1_000_000),
  tipo: z.enum(['local', 'visitante'])
});

const service = new ApuestaService(apuestaRepo, eventoRepo, saldoService);
const ctrl = new ApuestasController(service);

const router = Router();
router.post('/crear', verifyToken, validateSchema(crearSchema), ctrl.crear);
router.get('/mis-apuestas', verifyToken, ctrl.misApuestas);

export default router;
