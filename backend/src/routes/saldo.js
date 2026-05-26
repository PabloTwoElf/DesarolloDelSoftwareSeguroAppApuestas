import { Router } from 'express';
import { z } from 'zod';
import { verifyToken } from '../middleware/auth.js';
import { validateSchema } from '../middleware/validation.js';
import { supabase } from '../config/supabase.js';
import { SaldoRepository } from '../repositories/SaldoRepository.js';
import { TransaccionRepository } from '../repositories/TransaccionRepository.js';
import { SaldoService } from '../services/SaldoService.js';
import { SaldoController } from '../controllers/saldoController.js';

const montoSchema = z.object({ monto: z.number().positive().max(1_000_000) });

const saldoRepo = new SaldoRepository(supabase);
const transRepo = new TransaccionRepository(supabase);
const service = new SaldoService(saldoRepo, transRepo);
const ctrl = new SaldoController(service);

const router = Router();
router.get('/', verifyToken, ctrl.consultar);
router.post('/depositar', verifyToken, validateSchema(montoSchema), ctrl.depositar);
router.post('/retirar',   verifyToken, validateSchema(montoSchema), ctrl.retirar);

export default router;

export { saldoRepo, transRepo, service as saldoService };
