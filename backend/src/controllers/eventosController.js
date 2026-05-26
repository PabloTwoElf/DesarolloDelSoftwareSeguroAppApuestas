export class EventosController {
  constructor(eventoService) {
    this.service = eventoService;
  }

  listarActivos = async (_req, res, next) => {
    try { res.json(await this.service.listarActivos()); }
    catch (e) { next(e); }
  };

  listarTodos = async (_req, res, next) => {
    try { res.json(await this.service.listarTodos()); }
    catch (e) { next(e); }
  };

  crear = async (req, res, next) => {
    try { res.status(201).json(await this.service.crear(req.body)); }
    catch (e) { next(e); }
  };

  cerrar = async (req, res, next) => {
    try { res.json(await this.service.cerrar(Number(req.params.id), req.body.resultado)); }
    catch (e) { next(e); }
  };
}
