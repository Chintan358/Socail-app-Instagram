import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import { useToast } from '../../context/ToastContext'
import { formatRelativeTime } from '../../utils/formatters'
import { SAMPLE_NOTIFICATIONS } from '../../utils/mockData'

export default function NotificationsPage() {
  const { showToast } = useToast()
  const [items, setItems] = useState(SAMPLE_NOTIFICATIONS)

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })))
    showToast('All notifications marked as read', 'success')
  }

  const labelFor = (type) => {
    switch (type) {
      case 'follow':
        return 'started following you.'
      case 'like':
        return 'liked your post.'
      case 'comment':
        return 'commented on your post.'
      case 'message':
        return 'sent you a message.'
      default:
        return 'interacted with you.'
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">Notifications</h1>
        {items.some((n) => !n.is_read) && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You're all caught up."
        />
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() =>
                setItems((prev) =>
                  prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x))
                )
              }
              className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50 ${
                !n.is_read ? 'bg-indigo-50/40' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <Avatar
                  src={n.actor?.avatar_url}
                  alt={n.actor?.username}
                  size="sm"
                />
                <p className="text-sm text-slate-700">
                  <Link
                    to={`/profile/${n.actor?.username}`}
                    className="font-semibold text-slate-900 hover:underline"
                  >
                    {n.actor?.username}
                  </Link>{' '}
                  {labelFor(n.notification_type)}{' '}
                  <span className="text-xs text-slate-400">
                    {formatRelativeTime(n.created_at)}
                  </span>
                </p>
              </div>
              {!n.is_read && (
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
