import { useCallback, useEffect, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { MessageCircle, Send } from 'lucide-react'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { socialService } from '../../services/socialService'
import { formatRelativeTime } from '../../utils/formatters'

export default function MessagesPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const { refreshCounts } = useOutletContext()
  const [params] = useSearchParams()
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(() => {
    const c = params.get('conv')
    return c ? Number(c) : null
  })
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState('')

  const loadConversations = useCallback(async () => {
    try {
      const data = await socialService.getConversations()
      const list = Array.isArray(data) ? data : []
      setConversations(list)
      setActiveId((prev) => prev || list[0]?.id || null)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  const loadMessages = useCallback(
    async (convId) => {
      if (!convId) return
      try {
        const data = await socialService.getMessages(convId)
        setMessages(data.results || [])
        refreshCounts?.()
      } catch {
        // ignore
      }
    },
    [refreshCounts]
  )

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  useEffect(() => {
    if (!activeId) return
    loadMessages(activeId)
    const timer = setInterval(() => loadMessages(activeId), 5000)
    return () => clearInterval(timer)
  }, [activeId, loadMessages])

  const activeConv = conversations.find((c) => c.id === activeId)

  const handleSend = async (e) => {
    e.preventDefault()
    if (!draft.trim() || !activeId) return
    const text = draft.trim()
    setDraft('')
    try {
      const sent = await socialService.sendMessage(activeId, text)
      setMessages((prev) => [...prev, sent])
      loadConversations()
    } catch {
      showToast('Failed to send message.', 'error')
      setDraft(text)
    }
  }

  if (loading) {
    return <div className="h-[70vh] animate-pulse rounded-2xl bg-slate-200" />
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
                  {conv.last_message?.content || 'No messages yet'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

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
                const isMine = m.sender?.id === user?.id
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
