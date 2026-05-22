export class ClickLokerService {
  constructor(clickRepo) {
    this.repo = clickRepo;
  }

  async saveBatch(userId, events) {
    const rows = events.map((e) => ({
      user_id: userId,
      element: String(e.element).slice(0, 120),
      path: String(e.path).slice(0, 250),
      x: Math.round(e.x),
      y: Math.round(e.y),
      ts: e.ts ? new Date(e.ts).toISOString() : new Date().toISOString()
    }));
    return this.repo.insertMany(rows);
  }

  getStats() {
    return this.repo.getStats();
  }
}
