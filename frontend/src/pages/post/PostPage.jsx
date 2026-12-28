import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import PostCard from '../../components/posts/PostCard'
import PostDetailModal from '../../components/posts/PostDetailModal'
import EmptyState from '../../components/common/EmptyState'
import { PostSkeleton } from '../../components/common/Skeleton'
import { postService } from '../../services/postService'

export default function PostPage() {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    postService
      .getPost(id)
      .then((data) => {
        if (active) setPost(data)
      })
      .catch(() => {
        if (active) setPost(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading) return <PostSkeleton />

  if (!post) {
    return (
      <EmptyState
        title="Post not found"
        description="This post may have been deleted or the link is invalid."
        action={
          <Link
            to="/"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Feed
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      <PostCard
        post={post}
        onLikeToggle={async () => {
          const wasLiked = post.is_liked
          setPost((p) => ({
            ...p,
            is_liked: !wasLiked,
            likes_count: wasLiked ? p.likes_count - 1 : p.likes_count + 1,
          }))
          if (wasLiked) await postService.unlikePost(post.id)
          else await postService.likePost(post.id)
        }}
        onBookmarkToggle={async () => {
          const wasSaved = post.is_bookmarked
          setPost((p) => ({ ...p, is_bookmarked: !wasSaved }))
          if (wasSaved) await postService.unbookmarkPost(post.id)
          else await postService.bookmarkPost(post.id)
        }}
        onOpenDetail={() => setDetailOpen(true)}
      />

      <PostDetailModal
        post={post}
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
      />
    </div>
  )
}
