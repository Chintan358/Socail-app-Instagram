import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home,
  Compass,
  Search,
  MessageCircle,
  Bell,
  PlusSquare,
  Bookmark,
  User,
  Settings,
  LogOut,
} from 'lucide-react'
import Logo from '../common/Logo'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function LeftSidebar({ onOpenCreate, unreadNotifications = 0, unreadMessages = 0 }) {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    showToast('Signed out successfully', 'info')
    navigate('/login')
  }

  const navItems = [
    { to: '/', icon: Home, label: 'Home', end: true },
    { to: '/explore', icon: Compass, label: 'Explore' },
    { to: '/explore?focus=search', icon: Search, label: 'Search' },
    { to: '/messages', icon: MessageCircle, label: 'Messages', badge: unreadMessages },
    { to: '/notifications', icon: Bell, label: 'Notifications', badge: unreadNotifications },
    { to: '/saved', icon: Bookmark, label: 'Saved Posts' },
    { to: `/profile/${user?.username || 'me'}`, icon: User, label: 'Profile' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white px-4 py-6 md:flex">
      <div className="space-y-6">
        <div className="px-2">
          <NavLink to="/">
            <Logo />
          </NavLink>
        </div>

        <nav className="space-y-1" aria-label="Main navigation">
          {navItems.map(({ to, icon: Icon, label, end, badge }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </span>
              {badge > 0 && (
                <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={onOpenCreate}
            className="mt-2 flex w-full items-center gap-3 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <PlusSquare className="h-5 w-5" />
            <span>Create Post</span>
          </button>
        </nav>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
      >
        <LogOut className="h-5 w-5" />
        <span>Logout</span>
      </button>
    </aside>
  )
}
