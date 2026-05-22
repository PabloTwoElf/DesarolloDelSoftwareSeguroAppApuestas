/** Repository Pattern: aísla acceso a la tabla users. */
export class UserRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  /** @returns {Promise<{id,email,password_hash,nombre,rol}|null>} */
  async findByEmail(email) {
    const { data, error } = await this.db
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    if (error) throw error;
    return data;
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

  async create({ email, password_hash, nombre, rol }) {
    const { data, error } = await this.db
      .from('users')
      .insert({ email, password_hash, nombre, rol })
      .select('id,email,nombre,rol,created_at')
      .single();
    if (error) throw error;
    return data;
  }
}
