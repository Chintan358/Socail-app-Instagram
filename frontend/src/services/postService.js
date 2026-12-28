import api from './api'

export const postService = {
  async getFeed(page = 1) {
    const { data } = await api.get('/posts/feed/', { params: { page } })
    return data
  },
  async getExplore(page = 1) {
    const { data } = await api.get('/posts/explore/', { params: { page } })
    return data
  },
  async getUserPosts(username, page = 1) {
    const { data } = await api.get(
      `/posts/user/${encodeURIComponent(username)}/`,
      { params: { page } }
    )
    return data
  },
  async getPost(id) {
    const { data } = await api.get(`/posts/${id}/`)
    return data
  },
  async createPost(formData, onUploadProgress) {
    const { data } = await api.post('/posts/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    })
    return data
  },
  async updateCaption(id, caption) {
    const { data } = await api.patch(`/posts/${id}/`, { caption })
    return data
  },
  async deletePost(id) {
    await api.delete(`/posts/${id}/`)
  },
  async likePost(id) {
    const { data } = await api.post(`/posts/${id}/like/`)
    return data
  },
  async unlikePost(id) {
    await api.delete(`/posts/${id}/like/`)
  },
  async getComments(postId, page = 1) {
    const { data } = await api.get(`/posts/${postId}/comments/`, {
      params: { page },
    })
    return data
  },
  async addComment(postId, content) {
    const { data } = await api.post(`/posts/${postId}/comments/`, { content })
    return data
  },
  async deleteComment(commentId) {
    await api.delete(`/comments/${commentId}/`)
  },
  async getBookmarks(page = 1) {
    const { data } = await api.get('/bookmarks/', { params: { page } })
    return data
  },
  async bookmarkPost(postId) {
    const { data } = await api.post(`/bookmarks/${postId}/`)
    return data
  },
  async unbookmarkPost(postId) {
    await api.delete(`/bookmarks/${postId}/`)
  },
}
