import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Camera, ImagePlus } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import { PostSkeleton } from '../../components/common/Skeleton'
import PostCard from '../../components/posts/PostCard'
import PostDetailModal from '../../components/posts/PostDetailModal'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { postService } from '../../services/postService'

export default function HomeFeedPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const { openCreatePost, newPostEvent } = useOutletContext()
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [selectedPost, setSelectedPost] = useState(null)

  const fetchFeed = useCallback(async (pageNum = 1, append = false) => {
    if (append) setLoadingMore(true)
    else setLoading(true)
    setError('')
    try {
      const data = await postService.getFeed(pageNum)
      const results = data.results || []
      setPosts((prev) => (append ? [...prev, ...results] : results))
      setHasNext(Boolean(data.next))
      setPage(pageNum)
    } catch {
      setError('Could not load your feed.')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    fetchFeed(1, false)
  }, [fetchFeed])

  useEffect(() => {
    if (newPostEvent) {
      setPosts((prev) => [newPostEvent, ...prev])
    }
  }, [newPostEvent])

  const handleLikeToggle = async (postId) => {
    const target = posts.find((p) => p.id === postId) || selectedPost
    if (!target) return
    const wasLiked = target.is_liked
    const optimistic = (p) =>
      p.id === postId
        ? {
            ...p,
            is_liked: !wasLiked,
            likes_count: wasLiked ? p.likes_count - 1 : p.likes_count + 1,
          }
        : p
    setPosts((prev) => prev.map(optimistic))
    if (selectedPost?.id === postId) setSelectedPost(optimistic)
    try {
      if (wasLiked) await postService.unlikePost(postId)
      else await postService.likePost(postId)
    } catch {
      fetchFeed(1, false)
      showToast('Could not update like.', 'error')
    }
  }

  const handleBookmarkToggle = async (postId) => {
    const target = posts.find((p) => p.id === postId) || selectedPost
    if (!target) return
    const wasSaved = target.is_bookmarked
    const optimistic = (p) =>
      p.id === postId ? { ...p, is_bookmarked: !wasSaved } : p
    setPosts((prev) => prev.map(optimistic))
    if (selectedPost?.id === postId) setSelectedPost(optimistic)
    try {
      if (wasSaved) await postService.unbookmarkPost(postId)
      else await postService.bookmarkPost(postId)
      showToast(wasSaved ? 'Removed from saved' : 'Post saved', 'info')
    } catch {
      showToast('Could not update bookmark.', 'error')
    }
  }

  const handleUpdateCaption = async (postId, caption) => {
    try {
      const updated = await postService.updateCaption(postId, caption)
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)))
    } catch {
      showToast('Could not update caption.', 'error')
    }
  }

  const handleDelete = async (postId) => {
    try {
      await postService.deletePost(postId)
      setPosts((prev) => prev.filter((p) => p.id !== postId))
      showToast('Post deleted', 'info')
    } catch {
      showToast('Could not delete post.', 'error')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <Avatar
          src={user?.avatar_url}
          alt={user?.full_name || user?.username}
          size="sm"
        />
        <button
          type="button"
          onClick={openCreatePost}
          className="flex-1 rounded-xl bg-slate-100 px-4 py-2.5 text-left text-sm text-slate-500 transition hover:bg-slate-200/70"
        >
          Share a photo with your followers...
        </button>
        <button
          type="button"
          onClick={openCreatePost}
          className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
        >
          <ImagePlus className="h-4 w-4" />
          <span className="hidden sm:inline">Photo</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-5">
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchFeed(1, false)} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="Your feed is empty"
          description="Follow people or create your first post to see updates here."
          action={
            <button
              type="button"
              onClick={openCreatePost}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create Post
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLikeToggle={handleLikeToggle}
              onBookmarkToggle={handleBookmarkToggle}
              onOpenDetail={setSelectedPost}
              onUpdateCaption={handleUpdateCaption}
              onDelete={handleDelete}
            />
          ))}

          {hasNext && (
            <button
              type="button"
              onClick={() => fetchFeed(page + 1, true)}
              disabled={loadingMore}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {loadingMore ? 'Loading...' : 'Load more posts'}
            </button>
          )}
        </div>
      )}

      <PostDetailModal
        post={selectedPost}
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
        onLikeToggle={handleLikeToggle}
        onBookmarkToggle={handleBookmarkToggle}
      />
    </div>
  )
}
