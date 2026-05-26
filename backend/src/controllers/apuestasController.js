export class ApuestasController {
  constructor(apuestaService) {
    this.service = apuestaService;
  }

  crear = async (req, res, next) => {
    try { res.status(201).json(await this.service.crear(req.user.id, req.body)); }
    catch (e) { next(e); }
  };

  misApuestas = async (req, res, next) => {
    try { res.json(await this.service.listarMias(req.user.id)); }
    catch (e) { next(e); }
  };
}
