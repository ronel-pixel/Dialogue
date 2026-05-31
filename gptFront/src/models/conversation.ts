import type { ChatMessage } from './chat'

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

export interface ConversationSummary {
  id: string
  title: string
  preview: string
  messageCount: number
  updatedAt: Date
}
