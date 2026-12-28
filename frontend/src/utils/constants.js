export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Lumina'
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
