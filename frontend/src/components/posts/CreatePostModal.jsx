import { useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import Modal from '../common/Modal'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { validateImageFile } from '../../utils/formatters'

export default function CreatePostModal({ isOpen, onClose, onCreated }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const resetState = () => {
    setFile(null)
    setPreview('')
    setCaption('')
    setError('')
    setProgress(0)
    setSubmitting(false)
  }

  const handleClose = () => {
    if (submitting) return
    resetState()
    onClose()
  }

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0]
    if (!selected) return
    const validationError = validateImageFile(selected)
    if (validationError) {
      setError(validationError)
      setFile(null)
      setPreview('')
      return
    }
    setError('')
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('Please choose an image to upload.')
      return
    }
    setSubmitting(true)
    setProgress(35)

    // Phase 5 will upload FormData via Axios with real onUploadProgress.
    setTimeout(() => {
      setProgress(100)
      const createdPost = {
        id: Date.now(),
        author: {
          id: user?.id || 1,
          username: user?.username || 'alex_morgan',
          full_name: user?.full_name || 'Alex Morgan',
          avatar_url: user?.avatar_url,
        },
        image_url: preview,
        caption: caption.trim(),
        likes_count: 0,
        comments_count: 0,
        is_liked: false,
        is_bookmarked: false,
        created_at: new Date().toISOString(),
      }
      if (onCreated) onCreated(createdPost)
      showToast('Post published!', 'success')
      resetState()
      onClose()
    }, 350)
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create new post">
      <form onSubmit={handleSubmit} className="space-y-4">
        {!preview ? (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30">
            <ImagePlus className="mb-2 h-10 w-10 text-indigo-500" />
            <span className="text-sm font-semibold text-slate-800">
              Select an image to share
            </span>
            <span className="mt-1 text-xs text-slate-500">
              JPG, JPEG, PNG or WEBP up to 5 MB
            </span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        ) : (
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img
              src={preview}
              alt="Upload preview"
              className="max-h-72 w-full object-contain"
            />
            <button
              type="button"
              onClick={() => {
                setFile(null)
                setPreview('')
              }}
              className="absolute right-2 top-2 rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900"
              aria-label="Remove selected image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <div>
          <label
            htmlFor="post-caption"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Caption
          </label>
          <textarea
            id="post-caption"
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={2200}
            placeholder="Write a caption..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {submitting && (
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-right text-xs text-slate-500">
              Uploading {progress}%
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !file}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
