import api from './api'

export const userService = {
  async getProfile(username) {
    const { data } = await api.get(`/profiles/${encodeURIComponent(username)}/`)
    return data
  },
  async getMyProfile() {
    const { data } = await api.get('/profiles/me/')
    return data
  },
  async updateMyProfile(formData) {
    const { data } = await api.patch('/profiles/me/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  async searchUsers(query, page = 1) {
    const { data } = await api.get('/users/search/', {
      params: { q: query, page },
    })
    return data
  },
  async getSuggestions() {
    const { data } = await api.get('/users/suggestions/')
    return data
  },
  async follow(username) {
    const { data } = await api.post(`/follows/${encodeURIComponent(username)}/`)
    return data
  },
  async unfollow(username) {
    await api.delete(`/follows/${encodeURIComponent(username)}/`)
  },
  async getFollowers(username, page = 1) {
    const { data } = await api.get(
      `/follows/${encodeURIComponent(username)}/followers/`,
      { params: { page } }
    )
    return data
  },
  async getFollowing(username, page = 1) {
    const { data } = await api.get(
      `/follows/${encodeURIComponent(username)}/following/`,
      { params: { page } }
    )
    return data
  },
}
