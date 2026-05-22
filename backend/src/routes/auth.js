import { Router } from 'express';
import { z } from 'zod';
import { validateSchema } from '../middleware/validation.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { AuthService } from '../services/AuthService.js';
import { AuthController } from '../controllers/authController.js';
import { supabase } from '../config/supabase.js';

const registroSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  nombre: z.string().min(1).max(80),
  rol: z.enum(['user', 'admin']).optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const refreshSchema = z.object({ refreshToken: z.string().min(10) });

const userRepo = new UserRepository(supabase);
const authService = new AuthService(userRepo);
const ctrl = new AuthController(authService);

const router = Router();
router.post('/registro', validateSchema(registroSchema), ctrl.registro);
router.post('/login',    validateSchema(loginSchema),    ctrl.login);
router.post('/refresh',  validateSchema(refreshSchema),  ctrl.refresh);

export default router;
