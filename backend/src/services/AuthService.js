/** Servicio mínimo: sincroniza el usuario de Keycloak en nuestra BD. */
export class AuthService {
  constructor(userRepo, saldoRepo) {
    this.userRepo = userRepo;
    this.saldoRepo = saldoRepo;
  }

  async sync(jwtUser) {
    const user = await this.userRepo.upsert({
      id: jwtUser.id,
      email: jwtUser.email,
      nombre: jwtUser.nombre || jwtUser.email,
      rol: jwtUser.rol
    });
    const saldo = await this.saldoRepo.ensure(user.id, 1000);
    return { user, saldo: saldo.saldo };
  }
}
