export class SaldoRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  async findByUser(userId) {
    const { data, error } = await this.db
      .from('saldo_usuarios')
      .select('saldo,updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async ensure(userId, inicial = 1000) {
    const existing = await this.findByUser(userId);
    if (existing) return existing;
    const { data, error } = await this.db
      .from('saldo_usuarios')
      .insert({ user_id: userId, saldo: inicial })
      .select('saldo,updated_at')
      .single();
    if (error) throw error;
    return data;
  }

  async setSaldo(userId, nuevoSaldo) {
    const { data, error } = await this.db
      .from('saldo_usuarios')
      .update({ saldo: nuevoSaldo })
      .eq('user_id', userId)
      .select('saldo,updated_at')
      .single();
    if (error) throw error;
    return data;
  }
}
