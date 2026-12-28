import { NavLink } from 'react-router-dom'
import { Home, Compass, PlusSquare, Bell, User, MessageCircle } from 'lucide-react'
import Logo from '../common/Logo'
import { useAuth } from '../../context/AuthContext'

export function MobileTopBar({ unreadNotifications = 0, unreadMessages = 0 }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm md:hidden">
      <NavLink to="/">
        <Logo />
      </NavLink>
      <div className="flex items-center gap-3">
        <NavLink
          to="/notifications"
          className="relative rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadNotifications > 0 && (
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-indigo-600" />
          )}
        </NavLink>
        <NavLink
          to="/messages"
          className="relative rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"
          aria-label="Messages"
        >
          <MessageCircle className="h-5 w-5" />
          {unreadMessages > 0 && (
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-indigo-600" />
          )}
        </NavLink>
      </div>
    </header>
  )
}

export function MobileBottomNav({ onOpenCreate }) {
  const { user } = useAuth()

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 py-2 backdrop-blur-sm md:hidden"
    >
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `p-2 ${isActive ? 'text-indigo-600' : 'text-slate-600'}`
        }
        aria-label="Home"
      >
        <Home className="h-6 w-6" />
      </NavLink>
      <NavLink
        to="/explore"
        className={({ isActive }) =>
          `p-2 ${isActive ? 'text-indigo-600' : 'text-slate-600'}`
        }
        aria-label="Explore"
      >
        <Compass className="h-6 w-6" />
      </NavLink>
      <button
        type="button"
        onClick={onOpenCreate}
        className="rounded-xl bg-indigo-600 p-2 text-white shadow-sm"
        aria-label="Create post"
      >
        <PlusSquare className="h-5 w-5" />
      </button>
      <NavLink
        to="/notifications"
        className={({ isActive }) =>
          `p-2 ${isActive ? 'text-indigo-600' : 'text-slate-600'}`
        }
        aria-label="Notifications"
      >
        <Bell className="h-6 w-6" />
      </NavLink>
      <NavLink
        to={`/profile/${user?.username || 'me'}`}
        className={({ isActive }) =>
          `p-2 ${isActive ? 'text-indigo-600' : 'text-slate-600'}`
        }
        aria-label="Profile"
      >
        <User className="h-6 w-6" />
      </NavLink>
    </nav>
  )
}
