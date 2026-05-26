export class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  sync = async (req, res, next) => {
    try { res.json(await this.authService.sync(req.user)); }
    catch (e) { next(e); }
  };
}
