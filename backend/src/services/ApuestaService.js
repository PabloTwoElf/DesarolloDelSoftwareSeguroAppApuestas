import { AppError } from '../middleware/errorHandler.js';

export class ApuestaService {
  constructor(apuestaRepo, eventoRepo, saldoService) {
    this.apuestaRepo = apuestaRepo;
    this.eventoRepo = eventoRepo;
    this.saldoService = saldoService;
  }

  async crear(userId, { evento_id, monto, tipo }) {
    const evt = await this.eventoRepo.findById(evento_id);
    if (!evt) throw new AppError('Evento no existe', 404);
    if (evt.estado !== 'activo') throw new AppError('Evento cerrado', 400);

    const cuota = tipo === 'local' ? evt.cuota_local : evt.cuota_visitante;
    await this.saldoService._ajustar(userId, -monto, 'apuesta');

    return this.apuestaRepo.create({
      user_id: userId,
      evento_id,
      tipo,
      monto,
      cuota,
      resultado: 'pendiente'
    });
  }

  listarMias(userId) {
    return this.apuestaRepo.findByUser(userId);
  }
}
