/** JSON shapes returned by gptBack /api/v1 (camelCase). */

export type ApiChatRole = 'user' | 'assistant'

export interface ApiChatMessage {
  id: string
  role: ApiChatRole
  content: string
  timestamp: string
}

export interface ApiConversation {
  id: string
  title: string
  messages: ApiChatMessage[]
  createdAt: string
  updatedAt: string
}

export interface ApiConversationSummary {
  id: string
  title: string
  preview: string
  messageCount: number
  updatedAt: string
}

export interface ApiSendMessageResponse {
  userMessage: ApiChatMessage
  assistantMessage: ApiChatMessage
}

/** Structured error body from gptBack exception handlers */
export interface ApiErrorBody {
  code: string
  message: string
  details?: Record<string, unknown>
}
