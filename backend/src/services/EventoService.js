import { AppError } from '../middleware/errorHandler.js';

export class EventoService {
  constructor(eventoRepo, apuestaRepo, saldoService) {
    this.eventoRepo = eventoRepo;
    this.apuestaRepo = apuestaRepo;
    this.saldoService = saldoService;
  }

  listarActivos() {
    return this.eventoRepo.findActivos();
  }

  listarTodos() {
    return this.eventoRepo.findAll();
  }

  crear({ nombre, descripcion, fecha, cuota_local, cuota_visitante }) {
    return this.eventoRepo.create({ nombre, descripcion, fecha, cuota_local, cuota_visitante });
  }

  /** Cierra el evento y resuelve todas las apuestas pendientes. */
  async cerrar(id, resultado) {
    const evt = await this.eventoRepo.findById(id);
    if (!evt) throw new AppError('Evento no existe', 404);
    if (evt.estado === 'cerrado') throw new AppError('Evento ya cerrado', 400);

    const pendientes = await this.apuestaRepo.findPendientesByEvento(id);
    for (const a of pendientes) {
      const gana = (resultado === 'local' && a.tipo === 'local') ||
                   (resultado === 'visitante' && a.tipo === 'visitante');
      if (gana) {
        const premio = Number(a.monto) * Number(a.cuota);
        await this.apuestaRepo.updateResultado(a.id, 'ganada');
        await this.saldoService._ajustar(a.user_id, premio, 'ganancia');
      } else {
        await this.apuestaRepo.updateResultado(a.id, 'perdida');
      }
    }
    return this.eventoRepo.cerrar(id, resultado);
  }
}
