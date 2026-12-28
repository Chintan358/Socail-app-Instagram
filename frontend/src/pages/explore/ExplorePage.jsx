import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Compass } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import PostGrid from '../../components/posts/PostGrid'
import PostDetailModal from '../../components/posts/PostDetailModal'
import { useDebounce } from '../../hooks/useDebounce'
import { SAMPLE_POSTS, SAMPLE_SUGGESTED_USERS } from '../../utils/mockData'

export default function ExplorePage() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)
  const [selectedPost, setSelectedPost] = useState(null)

  const matchingUsers = debouncedQuery.trim()
    ? SAMPLE_SUGGESTED_USERS.filter(
        (u) =>
          u.username.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          u.full_name.toLowerCase().includes(debouncedQuery.toLowerCase())
      )
    : []

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users by username or name..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {debouncedQuery.trim() && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            People
          </h2>
          {matchingUsers.length === 0 ? (
            <p className="text-sm text-slate-500">
              No users found matching &ldquo;{debouncedQuery}&rdquo;.
            </p>
          ) : (
            <div className="space-y-3">
              {matchingUsers.map((person) => (
                <Link
                  key={person.id}
                  to={`/profile/${person.username}`}
                  className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50"
                >
                  <Avatar
                    src={person.avatar_url}
                    alt={person.full_name}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {person.username}
                    </p>
                    <p className="text-xs text-slate-500">{person.full_name}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Explore</h2>
        {SAMPLE_POSTS.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="Nothing to explore yet"
            description="Public posts will appear here."
          />
        ) : (
          <PostGrid posts={SAMPLE_POSTS} onSelectPost={setSelectedPost} />
        )}
      </div>

      <PostDetailModal
        post={selectedPost}
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  )
}
