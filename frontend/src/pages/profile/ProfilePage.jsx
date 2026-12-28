import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MapPin, Link as LinkIcon, Camera, Settings } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import Modal from '../../components/common/Modal'
import PostGrid from '../../components/posts/PostGrid'
import PostDetailModal from '../../components/posts/PostDetailModal'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { postService } from '../../services/postService'
import { socialService } from '../../services/socialService'
import { userService } from '../../services/userService'
import { formatCount } from '../../utils/formatters'

export default function ProfilePage() {
  const { username } = useParams()
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const targetUsername =
    !username || username === 'me' ? user?.username : username

  const [profileUser, setProfileUser] = useState(null)
  const [userPosts, setUserPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [listModal, setListModal] = useState(null)
  const [listUsers, setListUsers] = useState([])
  const [selectedPost, setSelectedPost] = useState(null)

  const isOwnProfile = targetUsername === user?.username

  const loadProfile = useCallback(async () => {
    if (!targetUsername) return
    setLoading(true)
    setError('')
    try {
      const [prof, postsData] = await Promise.all([
        userService.getProfile(targetUsername),
        postService.getUserPosts(targetUsername, 1),
      ])
      setProfileUser(prof)
      setUserPosts(postsData.results || [])
    } catch {
      setError('Profile could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [targetUsername])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handleFollowToggle = async () => {
    if (!profileUser) return
    const wasFollowing = profileUser.is_following
    try {
      if (wasFollowing) {
        await userService.unfollow(profileUser.username)
        setProfileUser((p) => ({
          ...p,
          is_following: false,
          followers_count: Math.max(0, p.followers_count - 1),
        }))
      } else {
        await userService.follow(profileUser.username)
        setProfileUser((p) => ({
          ...p,
          is_following: true,
          followers_count: p.followers_count + 1,
        }))
      }
    } catch {
      showToast('Could not update follow status.', 'error')
    }
  }

  const openListModal = async (type) => {
    setListModal(type)
    setListUsers([])
    try {
      const data =
        type === 'followers'
          ? await userService.getFollowers(targetUsername)
          : await userService.getFollowing(targetUsername)
      setListUsers(data.results || [])
    } catch {
      showToast('Could not load list.', 'error')
    }
  }

  const handleMessageUser = async () => {
    try {
      const conv = await socialService.startConversation(profileUser.username)
      navigate(`/messages?conv=${conv.id}`)
    } catch {
      showToast('Could not start conversation.', 'error')
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-44 rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-3 gap-2">
          <div className="aspect-square rounded-xl bg-slate-200" />
          <div className="aspect-square rounded-xl bg-slate-200" />
          <div className="aspect-square rounded-xl bg-slate-200" />
        </div>
      </div>
    )
  }

  if (error || !profileUser) {
    return <ErrorState message={error || 'User not found.'} onRetry={loadProfile} />
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar
            src={profileUser.avatar_url}
            alt={profileUser.full_name || profileUser.username}
            size="xl"
          />

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  {profileUser.full_name || profileUser.username}
                </h1>
                <p className="text-sm text-slate-500">@{profileUser.username}</p>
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
                    onClick={handleFollowToggle}
                    className={`rounded-xl px-5 py-2 text-xs font-semibold transition ${
                      profileUser.is_following
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {profileUser.is_following ? 'Following' : 'Follow'}
                  </button>
                  <button
                    type="button"
                    onClick={handleMessageUser}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Message
                  </button>
                </div>
              )}
            </div>

            {profileUser.bio && (
              <p className="text-sm leading-relaxed text-slate-700">
                {profileUser.bio}
              </p>
            )}

            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              {profileUser.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profileUser.location}
                </span>
              )}
              {profileUser.website && (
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
                  {profileUser.posts_count ?? userPosts.length}
                </span>{' '}
                <span className="text-slate-500">posts</span>
              </div>
              <button
                type="button"
                onClick={() => openListModal('followers')}
                className="hover:underline"
              >
                <span className="font-bold text-slate-900">
                  {formatCount(profileUser.followers_count || 0)}
                </span>{' '}
                <span className="text-slate-500">followers</span>
              </button>
              <button
                type="button"
                onClick={() => openListModal('following')}
                className="hover:underline"
              >
                <span className="font-bold text-slate-900">
                  {formatCount(profileUser.following_count || 0)}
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
        {listUsers.length === 0 ? (
          <p className="text-sm text-slate-500">No users to display.</p>
        ) : (
          <div className="space-y-3">
            {listUsers.map((person) => (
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
        )}
      </Modal>

      <PostDetailModal
        post={selectedPost}
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  )
}
