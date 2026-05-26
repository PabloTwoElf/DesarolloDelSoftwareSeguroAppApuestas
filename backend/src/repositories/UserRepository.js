/** Repository Pattern para tabla users (espejo de Keycloak). */
export class UserRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  async findById(id) {
    const { data, error } = await this.db
      .from('users')
      .select('id,email,nombre,rol,created_at')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async upsert({ id, email, nombre, rol }) {
    const { data, error } = await this.db
      .from('users')
      .upsert({ id, email, nombre, rol }, { onConflict: 'id' })
      .select('id,email,nombre,rol,created_at')
      .single();
    if (error) throw error;
    return data;
  }
}
