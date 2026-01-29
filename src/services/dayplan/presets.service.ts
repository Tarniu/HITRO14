import { api } from '../lib/api';

export const presetsApi = {
  async list() {
    return api.get('/dayplan/presets').then(r => r.data);
  },
  async get(key: string) {
    return api.get(`/dayplan/presets/${encodeURIComponent(key)}`).then(r => r.data);
  },
  async create(body: any) {
    return api.post('/dayplan/presets', body).then(r => r.data);
  },
  async update(id: string, body: any) {
    return api.put(`/dayplan/presets/${id}`, body).then(r => r.data);
  },
  async delete(id: string) {
    return api.delete(`/dayplan/presets/${id}`).then(r => r.data);
  },
};
