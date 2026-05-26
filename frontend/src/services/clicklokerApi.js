import { api } from './api';

export const clicklokerApi = {
  sendBatch: (events) => api.post('/clickloker/batch', { events }),
  getStats:  () => api.get('/clickloker/stats')
};
