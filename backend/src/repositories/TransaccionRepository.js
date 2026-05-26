export class TransaccionRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  async create({ user_id, tipo, monto }) {
    const { data, error } = await this.db
      .from('transacciones')
      .insert({ user_id, tipo, monto })
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  async findByUser(userId, { limit = 50 } = {}) {
    const { data, error } = await this.db
      .from('transacciones')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
}
