import { Router } from 'express';
import { z } from 'zod';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import { validateSchema } from '../middleware/validation.js';
import { supabase } from '../config/supabase.js';
import { EventoRepository } from '../repositories/EventoRepository.js';
import { ApuestaRepository } from '../repositories/ApuestaRepository.js';
import { EventoService } from '../services/EventoService.js';
import { EventosController } from '../controllers/eventosController.js';
import { saldoService } from './saldo.js';

const crearSchema = z.object({
  nombre: z.string().min(1).max(120),
  descripcion: z.string().max(500).optional(),
  fecha: z.string().datetime(),
  cuota_local: z.number().min(1).max(100),
  cuota_visitante: z.number().min(1).max(100)
});

const cerrarSchema = z.object({
  resultado: z.enum(['local', 'visitante', 'empate'])
});

const eventoRepo = new EventoRepository(supabase);
const apuestaRepo = new ApuestaRepository(supabase);
const service = new EventoService(eventoRepo, apuestaRepo, saldoService);
const ctrl = new EventosController(service);

const router = Router();
router.get('/',           verifyToken, ctrl.listarActivos);
router.get('/todos',      verifyToken, requireAdmin, ctrl.listarTodos);
router.post('/crear',     verifyToken, requireAdmin, validateSchema(crearSchema), ctrl.crear);
router.post('/:id/cerrar', verifyToken, requireAdmin, validateSchema(cerrarSchema), ctrl.cerrar);

export default router;
export { eventoRepo, apuestaRepo };
