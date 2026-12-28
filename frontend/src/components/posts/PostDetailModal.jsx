import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Bookmark, Send, Trash2 } from 'lucide-react'
import Modal from '../common/Modal'
import Avatar from '../common/Avatar'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { extractApiError } from '../../services/api'
import { postService } from '../../services/postService'
import { formatRelativeTime } from '../../utils/formatters'

export default function PostDetailModal({
  post,
  isOpen,
  onClose,
  onLikeToggle,
  onBookmarkToggle,
}) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen || !post?.id) return
    let active = true
    setLoadingComments(true)
    postService
      .getComments(post.id)
      .then((data) => {
        if (active) setComments(data.results || [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingComments(false)
      })
    return () => {
      active = false
    }
  }, [isOpen, post?.id])

  if (!post) return null

  const handleAddComment = async (e) => {
    e.preventDefault()
    const trimmed = commentText.trim()
    if (!trimmed) return
    setSubmitting(true)
    try {
      const created = await postService.addComment(post.id, trimmed)
      setComments((prev) => [...prev, created])
      setCommentText('')
    } catch (err) {
      showToast(extractApiError(err, 'Could not add comment.'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await postService.deleteComment(commentId)
      setComments((prev) => prev.filter((c) => c.id !== commentId))
      showToast('Comment deleted', 'info')
    } catch {
      showToast('Could not delete comment.', 'error')
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Post by @${post.author?.username}`}
      maxWidth="max-w-3xl"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-slate-100">
          <img
            src={post.image_url}
            alt={post.caption || 'Post detail'}
            className="h-full max-h-96 w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <Link
              to={`/profile/${post.author?.username}`}
              onClick={onClose}
              className="flex items-center gap-2.5 border-b border-slate-100 pb-3"
            >
              <Avatar
                src={post.author?.avatar_url}
                alt={post.author?.username}
                size="sm"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {post.author?.username}
                </p>
                <p className="text-xs text-slate-500">
                  {formatRelativeTime(post.created_at)}
                </p>
              </div>
            </Link>

            {post.caption && (
              <p className="mt-3 text-sm text-slate-800">{post.caption}</p>
            )}

            <div className="mt-4 max-h-48 space-y-3 overflow-y-auto pr-1">
              {loadingComments ? (
                <p className="text-xs text-slate-400">Loading comments...</p>
              ) : comments.length === 0 ? (
                <p className="text-xs text-slate-400">No comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-2 text-sm"
                  >
                    <div>
                      <span className="mr-1.5 font-semibold text-slate-900">
                        {c.author?.username}
                      </span>
                      <span className="text-slate-700">{c.content}</span>
                      <p className="text-[11px] text-slate-400">
                        {formatRelativeTime(c.created_at)}
                      </p>
                    </div>
                    {c.author?.username === user?.username && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(c.id)}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onLikeToggle && onLikeToggle(post.id)}
                className={`flex items-center gap-1.5 text-sm font-medium ${
                  post.is_liked ? 'text-rose-600' : 'text-slate-700'
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${post.is_liked ? 'fill-rose-600' : ''}`}
                />
                <span>{post.likes_count} likes</span>
              </button>

              <button
                type="button"
                onClick={() => onBookmarkToggle && onBookmarkToggle(post.id)}
                className={post.is_bookmarked ? 'text-indigo-600' : 'text-slate-600'}
                aria-label="Bookmark"
              >
                <Bookmark
                  className={`h-5 w-5 ${post.is_bookmarked ? 'fill-indigo-600' : ''}`}
                />
              </button>
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="rounded-xl bg-indigo-600 px-3 py-2 text-white transition hover:bg-indigo-700 disabled:opacity-40"
                aria-label="Post comment"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </Modal>
  )
}
