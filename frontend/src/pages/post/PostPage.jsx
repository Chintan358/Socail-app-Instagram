import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import PostCard from '../../components/posts/PostCard'
import PostDetailModal from '../../components/posts/PostDetailModal'
import EmptyState from '../../components/common/EmptyState'
import { SAMPLE_POSTS } from '../../utils/mockData'

export default function PostPage() {
  const { id } = useParams()
  const found = SAMPLE_POSTS.find((p) => String(p.id) === String(id))
  const [post, setPost] = useState(found || null)
  const [detailOpen, setDetailOpen] = useState(false)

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
        onLikeToggle={() =>
          setPost((p) => ({
            ...p,
            is_liked: !p.is_liked,
            likes_count: p.is_liked ? p.likes_count - 1 : p.likes_count + 1,
          }))
        }
        onBookmarkToggle={() =>
          setPost((p) => ({ ...p, is_bookmarked: !p.is_bookmarked }))
        }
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
