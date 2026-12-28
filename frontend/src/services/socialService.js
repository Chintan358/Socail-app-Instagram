import api from './api'

export const socialService = {
  async getNotifications(page = 1) {
    const { data } = await api.get('/notifications/', { params: { page } })
    return data
  },
  async markNotificationRead(id) {
    const { data } = await api.patch(`/notifications/${id}/read/`)
    return data
  },
  async markAllNotificationsRead() {
    const { data } = await api.post('/notifications/read-all/')
    return data
  },
  async getConversations() {
    const { data } = await api.get('/messages/conversations/')
    return data
  },
  async startConversation(username) {
    const { data } = await api.post('/messages/conversations/', { username })
    return data
  },
  async getMessages(conversationId, page = 1) {
    const { data } = await api.get(
      `/messages/conversations/${conversationId}/`,
      { params: { page } }
    )
    return data
  },
  async sendMessage(conversationId, content) {
    const { data } = await api.post(
      `/messages/conversations/${conversationId}/send/`,
      { content }
    )
    return data
  },
}
