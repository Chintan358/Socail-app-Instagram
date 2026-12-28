import { useEffect, useState } from 'react'
import { Bookmark } from 'lucide-react'
import EmptyState from '../../components/common/EmptyState'
import PostGrid from '../../components/posts/PostGrid'
import PostDetailModal from '../../components/posts/PostDetailModal'
import { postService } from '../../services/postService'

export default function SavedPostsPage() {
  const [saved, setSaved] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPost, setSelectedPost] = useState(null)

  useEffect(() => {
    let active = true
    postService
      .getBookmarks(1)
      .then((data) => {
        if (active) setSaved(data.results || [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">Saved Posts</h1>
        <p className="text-xs text-slate-500">
          Only you can see posts you have bookmarked.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="aspect-square animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved posts yet"
          description="Tap the bookmark icon on any post to save it for later."
        />
      ) : (
        <PostGrid posts={saved} onSelectPost={setSelectedPost} />
      )}

      <PostDetailModal
        post={selectedPost}
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  )
}
