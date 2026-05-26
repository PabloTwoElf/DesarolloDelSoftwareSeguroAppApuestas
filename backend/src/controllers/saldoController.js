export class SaldoController {
  constructor(saldoService) {
    this.service = saldoService;
  }

  consultar = async (req, res, next) => {
    try { res.json(await this.service.consultar(req.user.id)); }
    catch (e) { next(e); }
  };

  depositar = async (req, res, next) => {
    try { res.json(await this.service.depositar(req.user.id, req.body.monto)); }
    catch (e) { next(e); }
  };

  retirar = async (req, res, next) => {
    try { res.json(await this.service.retirar(req.user.id, req.body.monto)); }
    catch (e) { next(e); }
  };
}
