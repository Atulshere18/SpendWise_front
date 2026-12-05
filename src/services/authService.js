
import api from "./api";

const AUTH_URL = "/api/v1/auth";

export const authService = {
  async register(payload) {
    const response = await api.post(`${AUTH_URL}/register`, payload);
    return response.data.data;
  },

  async login(payload) {
    const response = await api.post(`${AUTH_URL}/login`, payload);
    return response.data.data;
  },

  async refresh() {
    const response = await api.post(`${AUTH_URL}/refresh`);
    return response.data.data;
  },

  async getMe() {
    const response = await api.get(`${AUTH_URL}/me`);
    return response.data.data;
  },

  async logout() {
    const response = await api.post(`${AUTH_URL}/logout`);
    return response.data;
  },
};
