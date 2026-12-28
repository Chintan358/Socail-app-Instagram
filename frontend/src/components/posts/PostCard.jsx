import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MoreHorizontal,
  Trash2,
  Pencil,
} from 'lucide-react'
import Avatar from '../common/Avatar'
import ConfirmDialog from '../common/ConfirmDialog'
import Modal from '../common/Modal'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatCount, formatRelativeTime } from '../../utils/formatters'

export default function PostCard({
  post,
  onLikeToggle,
  onBookmarkToggle,
  onOpenDetail,
  onUpdateCaption,
  onDelete,
}) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [captionDraft, setCaptionDraft] = useState(post.caption || '')

  const isOwner = user?.username === post.author?.username

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/p/${post.id}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      showToast('Post link copied to clipboard', 'success')
    } catch {
      showToast(shareUrl, 'info')
    }
  }

  const handleSaveCaption = (e) => {
    e.preventDefault()
    if (onUpdateCaption) {
      onUpdateCaption(post.id, captionDraft.trim())
    }
    setEditOpen(false)
    showToast('Post caption updated', 'success')
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:border-slate-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <Link
          to={`/profile/${post.author?.username}`}
          className="flex items-center gap-3"
        >
          <Avatar
            src={post.author?.avatar_url}
            alt={post.author?.full_name || post.author?.username}
            size="sm"
          />
          <div>
            <p className="text-sm font-semibold text-slate-900 hover:underline">
              {post.author?.username}
            </p>
            <p className="text-xs text-slate-500">
              {formatRelativeTime(post.created_at)}
            </p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Post options"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-20 mt-1 w-36 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    setCaptionDraft(post.caption || '')
                    setEditOpen(true)
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit caption
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    setDeleteOpen(true)
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Image */}
      <button
        type="button"
        onClick={() => onOpenDetail && onOpenDetail(post)}
        className="block w-full bg-slate-100 text-left"
      >
        <img
          src={post.image_url}
          alt={post.caption || `Post by ${post.author?.username}`}
          className="max-h-[540px] w-full object-cover"
          loading="lazy"
        />
      </button>

      {/* Actions */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onLikeToggle && onLikeToggle(post.id)}
              className={`flex items-center gap-1.5 text-sm font-medium transition ${
                post.is_liked
                  ? 'text-rose-600'
                  : 'text-slate-700 hover:text-rose-600'
              }`}
              aria-label={post.is_liked ? 'Unlike post' : 'Like post'}
            >
              <Heart
                className={`h-5 w-5 ${post.is_liked ? 'fill-rose-600' : ''}`}
              />
              <span>{formatCount(post.likes_count)}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDetail && onOpenDetail(post)}
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 transition hover:text-indigo-600"
              aria-label="Open comments"
            >
              <MessageCircle className="h-5 w-5" />
              <span>{formatCount(post.comments_count)}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 transition hover:text-indigo-600"
              aria-label="Share post link"
            >
              <Share2 className="h-5 w-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onBookmarkToggle && onBookmarkToggle(post.id)}
            className={`rounded-lg p-1 transition ${
              post.is_bookmarked
                ? 'text-indigo-600'
                : 'text-slate-600 hover:text-indigo-600'
            }`}
            aria-label={post.is_bookmarked ? 'Remove bookmark' : 'Save post'}
          >
            <Bookmark
              className={`h-5 w-5 ${post.is_bookmarked ? 'fill-indigo-600' : ''}`}
            />
          </button>
        </div>

        {/* Caption */}
        {post.caption && (
          <p className="mt-2.5 text-sm leading-relaxed text-slate-800">
            <Link
              to={`/profile/${post.author?.username}`}
              className="mr-1.5 font-semibold text-slate-900 hover:underline"
            >
              {post.author?.username}
            </Link>
            {post.caption}
          </p>
        )}
      </div>

      {/* Edit Caption Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit caption"
      >
        <form onSubmit={handleSaveCaption} className="space-y-4">
          <textarea
            rows={4}
            value={captionDraft}
            onChange={(e) => setCaptionDraft(e.target.value)}
            maxLength={2200}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            placeholder="Write a caption..."
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false)
          if (onDelete) onDelete(post.id)
        }}
        title="Delete post"
        message="Are you sure you want to permanently delete this post? Its image will also be removed."
        confirmLabel="Delete"
      />
    </article>
  )
}
