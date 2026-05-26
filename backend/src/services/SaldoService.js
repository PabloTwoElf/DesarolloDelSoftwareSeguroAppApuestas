import { AppError } from '../middleware/errorHandler.js';

export class SaldoService {
  constructor(saldoRepo, transRepo) {
    this.saldoRepo = saldoRepo;
    this.transRepo = transRepo;
  }

  async consultar(userId) {
    const s = await this.saldoRepo.ensure(userId);
    return { saldo: Number(s.saldo) };
  }

  async depositar(userId, monto) {
    if (monto <= 0) throw new AppError('Monto inválido', 400);
    const s = await this.saldoRepo.ensure(userId);
    const nuevo = Number(s.saldo) + monto;
    const out = await this.saldoRepo.setSaldo(userId, nuevo);
    await this.transRepo.create({ user_id: userId, tipo: 'deposito', monto });
    return { saldo: Number(out.saldo) };
  }

  async retirar(userId, monto) {
    if (monto <= 0) throw new AppError('Monto inválido', 400);
    const s = await this.saldoRepo.ensure(userId);
    if (Number(s.saldo) < monto) throw new AppError('Saldo insuficiente', 400);
    const nuevo = Number(s.saldo) - monto;
    const out = await this.saldoRepo.setSaldo(userId, nuevo);
    await this.transRepo.create({ user_id: userId, tipo: 'retiro', monto });
    return { saldo: Number(out.saldo) };
  }

  async _ajustar(userId, delta, tipo) {
    const s = await this.saldoRepo.ensure(userId);
    const nuevo = Number(s.saldo) + delta;
    if (nuevo < 0) throw new AppError('Saldo insuficiente', 400);
    const out = await this.saldoRepo.setSaldo(userId, nuevo);
    await this.transRepo.create({ user_id: userId, tipo, monto: Math.abs(delta) });
    return Number(out.saldo);
  }
}
