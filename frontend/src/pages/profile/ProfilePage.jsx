import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Link as LinkIcon, Camera, Settings } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import PostGrid from '../../components/posts/PostGrid'
import PostDetailModal from '../../components/posts/PostDetailModal'
import { useAuth } from '../../context/AuthContext'
import { formatCount } from '../../utils/formatters'
import { SAMPLE_POSTS, SAMPLE_SUGGESTED_USERS } from '../../utils/mockData'

export default function ProfilePage() {
  const { username } = useParams()
  const { user } = useAuth()
  const [isFollowing, setIsFollowing] = useState(false)
  const [listModal, setListModal] = useState(null) // 'followers' | 'following' | null
  const [selectedPost, setSelectedPost] = useState(null)

  const isOwnProfile = !username || username === user?.username || username === 'me'

  const profileUser = isOwnProfile
    ? user
    : SAMPLE_SUGGESTED_USERS.find((u) => u.username === username) || {
        username,
        full_name: username,
        bio: 'Photography & design enthusiast.',
        followers_count: 340,
        following_count: 180,
      }

  const userPosts = SAMPLE_POSTS.filter(
    (p) => p.author?.username === profileUser?.username
  )

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar
            src={profileUser?.avatar_url}
            alt={profileUser?.full_name || profileUser?.username}
            size="xl"
          />

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  {profileUser?.full_name || profileUser?.username}
                </h1>
                <p className="text-sm text-slate-500">@{profileUser?.username}</p>
              </div>

              {isOwnProfile ? (
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Settings className="h-4 w-4" />
                  Edit Profile
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFollowing((v) => !v)}
                    className={`rounded-xl px-5 py-2 text-xs font-semibold transition ${
                      isFollowing
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <Link
                    to="/messages"
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Message
                  </Link>
                </div>
              )}
            </div>

            {profileUser?.bio && (
              <p className="text-sm leading-relaxed text-slate-700">
                {profileUser.bio}
              </p>
            )}

            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              {profileUser?.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profileUser.location}
                </span>
              )}
              {profileUser?.website && (
                <a
                  href={profileUser.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-indigo-600 hover:underline"
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  {profileUser.website.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>

            <div className="flex gap-6 border-t border-slate-100 pt-3 text-sm">
              <div>
                <span className="font-bold text-slate-900">
                  {userPosts.length}
                </span>{' '}
                <span className="text-slate-500">posts</span>
              </div>
              <button
                type="button"
                onClick={() => setListModal('followers')}
                className="hover:underline"
              >
                <span className="font-bold text-slate-900">
                  {formatCount(profileUser?.followers_count || 0)}
                </span>{' '}
                <span className="text-slate-500">followers</span>
              </button>
              <button
                type="button"
                onClick={() => setListModal('following')}
                className="hover:underline"
              >
                <span className="font-bold text-slate-900">
                  {formatCount(profileUser?.following_count || 0)}
                </span>{' '}
                <span className="text-slate-500">following</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {userPosts.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No posts yet"
          description="Shared photos will appear here."
        />
      ) : (
        <PostGrid posts={userPosts} onSelectPost={setSelectedPost} />
      )}

      <Modal
        isOpen={Boolean(listModal)}
        onClose={() => setListModal(null)}
        title={listModal === 'followers' ? 'Followers' : 'Following'}
        maxWidth="max-w-sm"
      >
        <div className="space-y-3">
          {SAMPLE_SUGGESTED_USERS.map((person) => (
            <Link
              key={person.id}
              to={`/profile/${person.username}`}
              onClick={() => setListModal(null)}
              className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50"
            >
              <Avatar src={person.avatar_url} alt={person.username} size="sm" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {person.username}
                </p>
                <p className="text-xs text-slate-500">{person.full_name}</p>
              </div>
            </Link>
          ))}
        </div>
      </Modal>

      <PostDetailModal
        post={selectedPost}
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  )
}
