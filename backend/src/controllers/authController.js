export class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  registro = async (req, res, next) => {
    try { res.status(201).json(await this.authService.registro(req.body)); }
    catch (e) { next(e); }
  };

  login = async (req, res, next) => {
    try { res.json(await this.authService.login(req.body)); }
    catch (e) { next(e); }
  };

  refresh = async (req, res, next) => {
    try { res.json(await this.authService.refresh(req.body.refreshToken)); }
    catch (e) { next(e); }
  };
}
