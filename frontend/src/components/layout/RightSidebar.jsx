import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../common/Avatar'
import { UserRowSkeleton } from '../common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { userService } from '../../services/userService'

export default function RightSidebar() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [followedIds, setFollowedIds] = useState(new Set())

  useEffect(() => {
    let active = true
    userService
      .getSuggestions()
      .then((data) => {
        if (!active) return
        setSuggestions(Array.isArray(data) ? data : [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleFollow = async (person) => {
    const isFollowing = followedIds.has(person.id)
    try {
      if (isFollowing) {
        await userService.unfollow(person.username)
        setFollowedIds((prev) => {
          const next = new Set(prev)
          next.delete(person.id)
          return next
        })
      } else {
        await userService.follow(person.username)
        setFollowedIds((prev) => new Set(prev).add(person.id))
      }
    } catch {
      showToast('Could not update follow status.', 'error')
    }
  }

  return (
    <aside className="sticky top-0 hidden h-screen w-80 shrink-0 flex-col gap-6 px-6 py-6 lg:flex">
      {user && (
        <Link
          to={`/profile/${user.username}`}
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 transition hover:border-slate-300"
        >
          <Avatar src={user.avatar_url} alt={user.full_name || user.username} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.username}
            </p>
            <p className="truncate text-xs text-slate-500">{user.full_name}</p>
          </div>
          <span className="text-xs font-semibold text-indigo-600">View</span>
        </Link>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Suggested for you
          </h3>
          <Link
            to="/explore"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Explore
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2">
            <UserRowSkeleton />
            <UserRowSkeleton />
            <UserRowSkeleton />
          </div>
        ) : suggestions.length === 0 ? (
          <p className="text-xs text-slate-500">No suggestions right now.</p>
        ) : (
          <div className="space-y-3">
            {suggestions.map((person) => {
              const isFollowing = followedIds.has(person.id)
              return (
                <div
                  key={person.id}
                  className="flex items-center justify-between gap-2"
                >
                  <Link
                    to={`/profile/${person.username}`}
                    className="flex min-w-0 items-center gap-2.5"
                  >
                    <Avatar
                      src={person.avatar_url}
                      alt={person.full_name || person.username}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 hover:underline">
                        {person.username}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {person.full_name}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleFollow(person)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      isFollowing
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </aside>
  )
}
