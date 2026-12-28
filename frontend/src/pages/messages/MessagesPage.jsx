import { useState } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { formatRelativeTime } from '../../utils/formatters'
import { SAMPLE_CONVERSATIONS } from '../../utils/mockData'

export default function MessagesPage() {
  const { user } = useAuth()
  const [conversations] = useState(SAMPLE_CONVERSATIONS)
  const [activeId, setActiveId] = useState(SAMPLE_CONVERSATIONS[0]?.id || null)
  const [draft, setDraft] = useState('')
  const [messagesByConv, setMessagesByConv] = useState({
    1: [
      {
        id: 1,
        sender_id: 2,
        content: 'Loved the lighting on your latest studio shot!',
        created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      },
    ],
    2: [
      {
        id: 2,
        sender_id: 1,
        content: 'Let us catch up this weekend.',
        created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      },
    ],
  })

  const activeConv = conversations.find((c) => c.id === activeId)
  const messages = messagesByConv[activeId] || []

  const handleSend = (e) => {
    e.preventDefault()
    if (!draft.trim() || !activeId) return
    setMessagesByConv((prev) => ({
      ...prev,
      [activeId]: [
        ...(prev[activeId] || []),
        {
          id: Date.now(),
          sender_id: user?.id || 1,
          content: draft.trim(),
          created_at: new Date().toISOString(),
        },
      ],
    }))
    setDraft('')
  }

  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={MessageCircle}
        title="No messages yet"
        description="Start a private conversation from any user profile."
      />
    )
  }

  return (
    <div className="grid h-[75vh] overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-5">
      {/* Conversation list */}
      <div className="border-b border-slate-200 sm:col-span-2 sm:border-b-0 sm:border-r">
        <div className="border-b border-slate-100 px-4 py-3">
          <h1 className="text-sm font-bold text-slate-900">Messages</h1>
        </div>
        <div className="divide-y divide-slate-100 overflow-y-auto">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => setActiveId(conv.id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                conv.id === activeId ? 'bg-indigo-50/60' : ''
              }`}
            >
              <Avatar
                src={conv.other_user?.avatar_url}
                alt={conv.other_user?.username}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {conv.other_user?.username}
                  </p>
                  {conv.unread_count > 0 && (
                    <span className="h-2 w-2 rounded-full bg-indigo-600" />
                  )}
                </div>
                <p className="truncate text-xs text-slate-500">
                  {conv.last_message?.content}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active chat */}
      <div className="flex flex-col sm:col-span-3">
        {activeConv && (
          <>
            <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
              <Avatar
                src={activeConv.other_user?.avatar_url}
                alt={activeConv.other_user?.username}
                size="xs"
              />
              <span className="text-sm font-semibold text-slate-900">
                {activeConv.other_user?.username}
              </span>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {messages.map((m) => {
                const isMine = m.sender_id === (user?.id || 1)
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      isMine ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                        isMine
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {m.content}
                    </div>
                    <span className="mt-0.5 text-[10px] text-slate-400">
                      {formatRelativeTime(m.created_at)}
                    </span>
                  </div>
                )
              })}
            </div>

            <form
              onSubmit={handleSend}
              className="flex gap-2 border-t border-slate-100 p-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="rounded-xl bg-indigo-600 px-3.5 py-2 text-white transition hover:bg-indigo-700 disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
