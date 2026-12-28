import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Camera, ImagePlus } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import { PostSkeleton } from '../../components/common/Skeleton'
import PostCard from '../../components/posts/PostCard'
import PostDetailModal from '../../components/posts/PostDetailModal'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { SAMPLE_POSTS } from '../../utils/mockData'

export default function HomeFeedPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const { openCreatePost, newPostEvent } = useOutletContext()
  const [posts, setPosts] = useState(SAMPLE_POSTS)
  const [loading] = useState(false)
  const [selectedPost, setSelectedPost] = useState(null)

  useEffect(() => {
    if (newPostEvent) {
      setPosts((prev) => [newPostEvent, ...prev])
    }
  }, [newPostEvent])

  const handleLikeToggle = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              is_liked: !p.is_liked,
              likes_count: p.is_liked ? p.likes_count - 1 : p.likes_count + 1,
            }
          : p
      )
    )
    setSelectedPost((prev) =>
      prev && prev.id === postId
        ? {
            ...prev,
            is_liked: !prev.is_liked,
            likes_count: prev.is_liked
              ? prev.likes_count - 1
              : prev.likes_count + 1,
          }
        : prev
    )
  }

  const handleBookmarkToggle = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, is_bookmarked: !p.is_bookmarked } : p
      )
    )
    setSelectedPost((prev) =>
      prev && prev.id === postId
        ? { ...prev, is_bookmarked: !prev.is_bookmarked }
        : prev
    )
    showToast('Updated saved posts', 'info')
  }

  const handleUpdateCaption = (postId, caption) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, caption } : p))
    )
  }

  const handleDelete = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId))
    showToast('Post deleted', 'info')
  }

  return (
    <div className="space-y-5">
      {/* Post creation shortcut */}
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

      {/* Feed */}
      {loading ? (
        <div className="space-y-5">
          <PostSkeleton />
          <PostSkeleton />
        </div>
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
