import { useState } from 'react'
import { Bookmark } from 'lucide-react'
import EmptyState from '../../components/common/EmptyState'
import PostGrid from '../../components/posts/PostGrid'
import PostDetailModal from '../../components/posts/PostDetailModal'
import { SAMPLE_POSTS } from '../../utils/mockData'

export default function SavedPostsPage() {
  const [selectedPost, setSelectedPost] = useState(null)
  const saved = SAMPLE_POSTS.filter((p) => p.is_bookmarked)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">Saved Posts</h1>
        <p className="text-xs text-slate-500">
          Only you can see posts you have bookmarked.
        </p>
      </div>

      {saved.length === 0 ? (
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
