import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import LeftSidebar from './LeftSidebar'
import RightSidebar from './RightSidebar'
import { MobileBottomNav, MobileTopBar } from './MobileNav'
import CreatePostModal from '../posts/CreatePostModal'

export default function AppLayout() {
  const [createOpen, setCreateOpen] = useState(false)
  const [newPostEvent, setNewPostEvent] = useState(null)

  return (
    <div className="min-h-screen bg-slate-50">
      <MobileTopBar unreadNotifications={2} unreadMessages={1} />

      <div className="mx-auto flex max-w-7xl">
        <LeftSidebar
          onOpenCreate={() => setCreateOpen(true)}
          unreadNotifications={2}
          unreadMessages={1}
        />

        <main className="min-w-0 flex-1 px-4 pb-24 pt-5 md:px-8 md:pb-10">
          <div className="mx-auto max-w-xl">
            <Outlet context={{ openCreatePost: () => setCreateOpen(true), newPostEvent }} />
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
