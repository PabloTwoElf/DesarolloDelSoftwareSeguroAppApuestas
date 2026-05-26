export class EventoRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  async findActivos() {
    const { data, error } = await this.db
      .from('eventos')
      .select('*')
      .eq('estado', 'activo')
      .order('fecha', { ascending: true });
    if (error) throw error;
    return data;
  }

  async findAll() {
    const { data, error } = await this.db
      .from('eventos')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async findById(id) {
    const { data, error } = await this.db
      .from('eventos')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async create(evt) {
    const { data, error } = await this.db
      .from('eventos')
      .insert(evt)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  async cerrar(id, resultado) {
    const { data, error } = await this.db
      .from('eventos')
      .update({ estado: 'cerrado', resultado })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }
}
