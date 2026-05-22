export class ClickLokerRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  /** @param {Array<{user_id,element,path,x,y,ts}>} rows */
  async insertMany(rows) {
    if (!rows.length) return { inserted: 0 };
    const { error, count } = await this.db
      .from('click_events')
      .insert(rows, { count: 'exact' });
    if (error) throw error;
    return { inserted: count ?? rows.length };
  }

  async getStats() {
    const { data, error } = await this.db
      .from('click_events')
      .select('element');
    if (error) throw error;
    const map = new Map();
    for (const r of data) map.set(r.element, (map.get(r.element) || 0) + 1);
    return {
      total: data.length,
      porElemento: [...map.entries()]
        .map(([element, count]) => ({ element, count }))
        .sort((a, b) => b.count - a.count)
    };
  }
}
