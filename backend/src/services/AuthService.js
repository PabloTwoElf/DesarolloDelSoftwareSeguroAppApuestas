import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../middleware/errorHandler.js';

/** Service Layer + DI. Recibe UserRepository por constructor. */
export class AuthService {
  constructor(userRepo) {
    this.userRepo = userRepo;
  }

  #sign(user) {
    const payload = { id: user.id, email: user.email, rol: user.rol };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });
    const refreshToken = jwt.sign({ id: user.id }, process.env.REFRESH_SECRET, {
      expiresIn: process.env.REFRESH_EXPIRES_IN || '7d'
    });
    return { token, refreshToken };
  }

  async registro({ email, password, nombre, rol = 'user' }) {
    const existing = await this.userRepo.findByEmail(email);
    if (existing) throw new AppError('Email ya registrado', 409);
    const password_hash = await bcrypt.hash(password, 10);
    const user = await this.userRepo.create({ email, password_hash, nombre, rol });
    return { user, ...this.#sign(user) };
  }

  async login({ email, password }) {
    const u = await this.userRepo.findByEmail(email);
    if (!u) throw new AppError('Credenciales inválidas', 401);
    const ok = await bcrypt.compare(password, u.password_hash);
    if (!ok) throw new AppError('Credenciales inválidas', 401);
    const user = { id: u.id, email: u.email, nombre: u.nombre, rol: u.rol };
    return { user, ...this.#sign(user) };
  }

  async refresh(refreshToken) {
    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    } catch {
      throw new AppError('Refresh token inválido', 401);
    }
    const user = await this.userRepo.findById(payload.id);
    if (!user) throw new AppError('Usuario no existe', 401);
    return { user, ...this.#sign(user) };
  }
}
