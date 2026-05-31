import { useEffect, useState } from 'react'
import type { ConversationSummary } from '../models/conversation'
import { getUserErrorMessage } from '../errors/getUserErrorMessage'
import { listConversationSummaries } from '../services/api/conversationApi'
import { formatConversationDate } from '../utils/formatConversationDate'
import './ConversationHistoryPanel.css'

interface ConversationHistoryPanelProps {
  open: boolean
  activeConversationId: string | null
  refreshKey: number
  onClose: () => void
  onSelect: (id: string) => void
  panelId?: string
}

export function ConversationHistoryPanel({
  open,
  activeConversationId,
  refreshKey,
  onClose,
  onSelect,
  panelId = 'past-dialogues-panel',
}: ConversationHistoryPanelProps) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      setLoadError(null)
      try {
        const summaries = await listConversationSummaries()
        if (!cancelled) {
          setConversations(summaries)
        }
      } catch (error) {
        if (!cancelled) {
          setConversations([])
          setLoadError(getUserErrorMessage(error))
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [open, refreshKey])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  return (
    <div
      className={['history', open ? 'history--open' : ''].filter(Boolean).join(' ')}
      aria-hidden={!open}
    >
      <button
        type="button"
        className="history__backdrop"
        onClick={onClose}
        aria-label="Close past dialogues"
        tabIndex={open ? 0 : -1}
      />

      <aside
        id={panelId}
        className="history__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
      >
        <header className="history__head">
          <h2 id="history-title" className="history__title">
            Past dialogues
          </h2>
        </header>

        <div className="history__body">
          {isLoading ? (
            <p className="history__empty">Loading…</p>
          ) : loadError ? (
            <p className="history__empty">{loadError}</p>
          ) : conversations.length === 0 ? (
            <p className="history__empty">No past dialogues yet.</p>
          ) : (
            <ul className="history__list">
              {conversations.map((conversation) => {
                const isActive = conversation.id === activeConversationId

                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      className={[
                        'history__item',
                        isActive ? 'history__item--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => onSelect(conversation.id)}
                    >
                      <span className="history__item-title">{conversation.title}</span>
                      <span className="history__item-preview">{conversation.preview}</span>
                      <span className="history__item-meta">
                        {formatConversationDate(conversation.updatedAt)}
                        {' · '}
                        {conversation.messageCount} messages
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}
