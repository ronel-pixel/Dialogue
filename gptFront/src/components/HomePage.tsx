import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ChatMessage } from '../models/chat'
import { getUserErrorMessage } from '../errors/getUserErrorMessage'
import {
  createConversation,
  getConversation,
  sendMessage as sendMessageToApi,
} from '../services/api/conversationApi'
import {
  resolveComposingIntensity,
  resolveResponseExpression,
  type PresenceMode,
} from '../services/presenceLanguage'
import { ChatInput } from './ChatInput'
import { ChatMessageList } from './ChatMessageList'
import { ConversationHistoryPanel } from './ConversationHistoryPanel'
import { NewConversationButton } from './NewConversationButton'
import { Presence } from './Presence'
import './HomePage.css'

const EXPRESSION_DURATION_MS = 1400
const ABSORB_DURATION_MS = 450

function errorAssistantMessage(text: string): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: text,
    timestamp: new Date(),
  }
}

export function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isStartingConversation, setIsStartingConversation] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [draftLength, setDraftLength] = useState(0)
  const [presenceMode, setPresenceMode] = useState<PresenceMode>('dormant')
  const [composingIntensity, setComposingIntensity] = useState(0)
  const [conversationKey, setConversationKey] = useState(0)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0)
  const expressionTimeoutRef = useRef<number | null>(null)
  const absorbTimeoutRef = useRef<number | null>(null)

  const bumpHistoryRefresh = useCallback(() => {
    setHistoryRefreshKey((key) => key + 1)
  }, [])

  const clearPresenceTimers = useCallback(() => {
    if (expressionTimeoutRef.current !== null) {
      window.clearTimeout(expressionTimeoutRef.current)
      expressionTimeoutRef.current = null
    }
    if (absorbTimeoutRef.current !== null) {
      window.clearTimeout(absorbTimeoutRef.current)
      absorbTimeoutRef.current = null
    }
  }, [])

  const setBaselinePresence = useCallback(
    (focused: boolean, composingLength: number) => {
      if (!focused) {
        setComposingIntensity(0)
        setPresenceMode('dormant')
        return
      }

      const intensity = resolveComposingIntensity(composingLength)

      if (composingLength > 0) {
        setPresenceMode('composing')
        setComposingIntensity(intensity)
        return
      }

      // Cursor in the input field counts as engagement — cyan attentive state
      setComposingIntensity(0)
      setPresenceMode('attentive')
    },
    [],
  )

  const playExpression = useCallback(
    (mode: PresenceMode, focused: boolean, composingLength: number) => {
      clearPresenceTimers()
      setPresenceMode(mode)

      expressionTimeoutRef.current = window.setTimeout(() => {
        setBaselinePresence(focused, composingLength)
      }, EXPRESSION_DURATION_MS)
    },
    [clearPresenceTimers, setBaselinePresence],
  )

  useEffect(() => {
    return () => clearPresenceTimers()
  }, [clearPresenceTimers])

  useEffect(() => {
    if (historyOpen && !isProcessing) {
      setComposingIntensity(0)
      setPresenceMode('dormant')
    }
  }, [historyOpen, isProcessing])

  const startNewConversation = useCallback(async () => {
    const conversation = await createConversation()
    setActiveConversationId(conversation.id)
    setMessages(conversation.messages)
    return conversation
  }, [])

  useEffect(() => {
    let cancelled = false

    void (async () => {
      setIsStartingConversation(true)
      try {
        if (!cancelled) {
          await startNewConversation()
        }
      } catch (error) {
        if (!cancelled) {
          setPresenceMode('dormant')
          setMessages([errorAssistantMessage(getUserErrorMessage(error))])
        }
      } finally {
        if (!cancelled) {
          setIsStartingConversation(false)
          setPresenceMode('dormant')
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [startNewConversation])

  const handleDraftChange = (value: string) => {
    setDraftLength(value.length)

    if (isProcessing || presenceMode === 'absorbing') {
      return
    }

    setBaselinePresence(isFocused, value.length)
  }

  const handleFocusChange = (focused: boolean) => {
    setIsFocused(focused)

    if (isProcessing || presenceMode === 'absorbing') {
      return
    }

    setBaselinePresence(focused, draftLength)
  }

  const handleSend = async (content: string) => {
    setDraftLength(0)
    setComposingIntensity(0)
    clearPresenceTimers()

    setPresenceMode('absorbing')
    setIsProcessing(true)

    absorbTimeoutRef.current = window.setTimeout(() => {
      setPresenceMode('processing')
    }, ABSORB_DURATION_MS)

    try {
      let conversationId = activeConversationId

      if (!conversationId) {
        const created = await createConversation()
        conversationId = created.id
        setActiveConversationId(conversationId)
        setMessages(created.messages)
      }

      const { userMessage, assistantMessage } = await sendMessageToApi(
        conversationId,
        content,
      )

      setMessages((prev) => [...prev, userMessage, assistantMessage])
      bumpHistoryRefresh()

      if (absorbTimeoutRef.current !== null) {
        window.clearTimeout(absorbTimeoutRef.current)
        absorbTimeoutRef.current = null
      }

      playExpression(resolveResponseExpression(assistantMessage.content), isFocused, 0)
    } catch (error) {
      if (absorbTimeoutRef.current !== null) {
        window.clearTimeout(absorbTimeoutRef.current)
        absorbTimeoutRef.current = null
      }

      setMessages((prev) => [...prev, errorAssistantMessage(getUserErrorMessage(error))])
      playExpression('express-brief', isFocused, 0)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleNewConversation = async () => {
    if (isProcessing || isStartingConversation) return

    clearPresenceTimers()
    setIsStartingConversation(true)

    try {
      await startNewConversation()
      setIsProcessing(false)
      setIsFocused(false)
      setDraftLength(0)
      setComposingIntensity(0)
      setPresenceMode('dormant')
      setConversationKey((key) => key + 1)
      bumpHistoryRefresh()
    } catch (error) {
      setPresenceMode('dormant')
      setMessages([errorAssistantMessage(getUserErrorMessage(error))])
    } finally {
      setIsStartingConversation(false)
    }
  }

  const handleSelectConversation = async (id: string) => {
    if (isProcessing || isStartingConversation || id === activeConversationId) {
      setHistoryOpen(false)
      return
    }

    clearPresenceTimers()
    setIsProcessing(true)

    try {
      const conversation = await getConversation(id)
      setMessages(conversation.messages)
      setActiveConversationId(conversation.id)
      setIsFocused(false)
      setDraftLength(0)
      setComposingIntensity(0)
      setPresenceMode('dormant')
      setConversationKey((key) => key + 1)
      setHistoryOpen(false)
    } catch (error) {
      setPresenceMode('dormant')
      setMessages([errorAssistantMessage(getUserErrorMessage(error))])
    } finally {
      setIsProcessing(false)
    }
  }

  const inputDisabled = isProcessing || isStartingConversation || historyOpen

  return (
    <section
      className={[
        'dialogue',
        historyOpen ? 'dialogue--history-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <header className="dialogue__head">
        <Presence mode={presenceMode} intensity={composingIntensity} />
      </header>

      <ChatMessageList messages={messages} isTyping={isProcessing} />

      <ConversationHistoryPanel
        open={historyOpen}
        activeConversationId={activeConversationId}
        refreshKey={historyRefreshKey}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleSelectConversation}
        panelId="past-dialogues-panel"
      />

      <div className="dialogue__nav">
        <div className="dialogue__nav-left">
          <NewConversationButton
            onClick={handleNewConversation}
            disabled={inputDisabled}
          />
          <button
            type="button"
            className={[
              'dialogue__history',
              historyOpen ? 'dialogue__history--close' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => setHistoryOpen((open) => !open)}
            disabled={inputDisabled}
            aria-expanded={historyOpen}
            aria-controls="past-dialogues-panel"
          >
            {historyOpen ? 'Close' : 'Past dialogues'}
          </button>
        </div>
        <Link className="dialogue__about" to="/about">
          About
        </Link>
      </div>

      <footer className="dialogue__foot">
        <div className="dialogue__input-wrap">
          <ChatInput
            key={conversationKey}
            onSend={handleSend}
            disabled={inputDisabled}
            onFocusChange={handleFocusChange}
            onDraftChange={handleDraftChange}
          />
        </div>
      </footer>
    </section>
  )
}
