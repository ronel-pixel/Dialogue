import { useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '../models/chat'
import './ChatMessageList.css'

interface ChatMessageListProps {
  messages: ChatMessage[]
  isTyping: boolean
}

export function ChatMessageList({ messages, isTyping }: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const [freshId, setFreshId] = useState<string | null>(null)
  const prevLengthRef = useRef(messages.length)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  useEffect(() => {
    if (messages.length <= prevLengthRef.current) {
      prevLengthRef.current = messages.length
      return
    }

    const latest = messages[messages.length - 1]
    if (!latest) return

    setFreshId(latest.id)
    prevLengthRef.current = messages.length

    const timeout = window.setTimeout(() => setFreshId(null), 1200)
    return () => window.clearTimeout(timeout)
  }, [messages])

  return (
    <div className="flow">
      <div className="flow__track">
        {messages.map((message) => (
          <article
            key={message.id}
            className={[
              'flow__line',
              `flow__line--${message.role}`,
              message.id === freshId ? 'flow__line--fresh' : '',
              message.role === 'assistant' && message.id !== freshId ? 'flow__line--settled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <p className="flow__text">{message.content}</p>
          </article>
        ))}

        {isTyping && (
          <div className="flow__line flow__line--assistant flow__line--forming">
            <div className="flow__forming" aria-label="Forming response">
              <span />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
