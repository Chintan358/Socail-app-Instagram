import api from './api'

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register/', payload)
    return data
  },
  async login(payload) {
    const { data } = await api.post('/auth/login/', payload)
    return data
  },
  async logout(refresh) {
    await api.post('/auth/logout/', { refresh })
  },
  async getMe() {
    const { data } = await api.get('/auth/me/')
    return data
  },
  async changePassword(payload) {
    const { data } = await api.post('/auth/password/change/', payload)
    return data
  },
  async forgotPassword(email) {
    const { data } = await api.post('/auth/password/forgot/', { email })
    return data
  },
  async resetPassword(payload) {
    const { data } = await api.post('/auth/password/reset/', payload)
    return data
  },
}
