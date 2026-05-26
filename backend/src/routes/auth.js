import { Router } from 'express';
import { verifyToken } from '../middleware/auth.js';
import { supabase } from '../config/supabase.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { SaldoRepository } from '../repositories/SaldoRepository.js';
import { AuthService } from '../services/AuthService.js';
import { AuthController } from '../controllers/authController.js';

const userRepo = new UserRepository(supabase);
const saldoRepo = new SaldoRepository(supabase);
const authService = new AuthService(userRepo, saldoRepo);
const ctrl = new AuthController(authService);

const router = Router();
router.post('/sync', verifyToken, ctrl.sync);

export default router;
