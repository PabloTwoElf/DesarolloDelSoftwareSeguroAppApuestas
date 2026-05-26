export class ApuestaRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  async findByUser(userId, { limit } = {}) {
    let q = this.db
      .from('apuestas')
      .select('*, eventos(nombre, fecha, estado, resultado)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (limit) q = q.limit(limit);
    const { data, error } = await q;
    if (error) throw error;
    return data;
  }

  async findPendientesByEvento(eventoId) {
    const { data, error } = await this.db
      .from('apuestas')
      .select('*')
      .eq('evento_id', eventoId)
      .eq('resultado', 'pendiente');
    if (error) throw error;
    return data;
  }

  async create(apuesta) {
    const { data, error } = await this.db
      .from('apuestas')
      .insert(apuesta)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  async updateResultado(id, resultado) {
    const { data, error } = await this.db
      .from('apuestas')
      .update({ resultado })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }
}
