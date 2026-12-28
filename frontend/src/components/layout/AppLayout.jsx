import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import LeftSidebar from './LeftSidebar'
import RightSidebar from './RightSidebar'
import { MobileBottomNav, MobileTopBar } from './MobileNav'
import CreatePostModal from '../posts/CreatePostModal'
import { socialService } from '../../services/socialService'

export default function AppLayout() {
  const [createOpen, setCreateOpen] = useState(false)
  const [newPostEvent, setNewPostEvent] = useState(null)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [unreadMessages, setUnreadMessages] = useState(0)

  const refreshCounts = useCallback(async () => {
    try {
      const [notifData, convData] = await Promise.all([
        socialService.getNotifications(1),
        socialService.getConversations(),
      ])
      setUnreadNotifications(notifData.unread_count || 0)
      const msgCount = Array.isArray(convData)
        ? convData.reduce((acc, c) => acc + (c.unread_count || 0), 0)
        : 0
      setUnreadMessages(msgCount)
    } catch {
      // Ignore transient polling errors
    }
  }, [])

  useEffect(() => {
    refreshCounts()
    const interval = setInterval(refreshCounts, 30000)
    return () => clearInterval(interval)
  }, [refreshCounts])

  return (
    <div className="min-h-screen bg-slate-50">
      <MobileTopBar
        unreadNotifications={unreadNotifications}
        unreadMessages={unreadMessages}
      />

      <div className="mx-auto flex max-w-7xl">
        <LeftSidebar
          onOpenCreate={() => setCreateOpen(true)}
          unreadNotifications={unreadNotifications}
          unreadMessages={unreadMessages}
        />

        <main className="min-w-0 flex-1 px-4 pb-24 pt-5 md:px-8 md:pb-10">
          <div className="mx-auto max-w-xl">
            <Outlet
              context={{
                openCreatePost: () => setCreateOpen(true),
                newPostEvent,
                refreshCounts,
              }}
            />
          </div>
        </main>

        <RightSidebar />
      </div>

      <MobileBottomNav onOpenCreate={() => setCreateOpen(true)} />

      <CreatePostModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(post) => setNewPostEvent(post)}
      />
    </div>
  )
}
