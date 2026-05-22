import { Router } from 'express';
import { z } from 'zod';
import { validateSchema } from '../middleware/validation.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import { ClickLokerRepository } from '../repositories/ClickLokerRepository.js';
import { ClickLokerService } from '../services/ClickLokerService.js';
import { ClickLokerController } from '../controllers/clicklokerController.js';
import { supabase } from '../config/supabase.js';

const eventSchema = z.object({
  element: z.string().min(1).max(120),
  path: z.string().min(1).max(250),
  x: z.number(),
  y: z.number(),
  ts: z.union([z.string(), z.number()]).optional()
});

const batchSchema = z.object({
  events: z.array(eventSchema).min(1).max(200)
});

const repo = new ClickLokerRepository(supabase);
const service = new ClickLokerService(repo);
const ctrl = new ClickLokerController(service);

const router = Router();
router.post('/batch', verifyToken, validateSchema(batchSchema), ctrl.saveBatch);
router.get('/stats',  verifyToken, requireAdmin, ctrl.getStats);

export default router;
