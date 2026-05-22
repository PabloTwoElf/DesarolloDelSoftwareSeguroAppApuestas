export class ClickLokerController {
  constructor(service) {
    this.service = service;
  }

  saveBatch = async (req, res, next) => {
    try {
      const result = await this.service.saveBatch(req.user.id, req.body.events);
      res.status(201).json(result);
    } catch (e) { next(e); }
  };

  getStats = async (_req, res, next) => {
    try { res.json(await this.service.getStats()); }
    catch (e) { next(e); }
  };
}
