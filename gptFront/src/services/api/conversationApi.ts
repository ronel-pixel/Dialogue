import type { ChatMessage } from '../../models/chat'
import type { Conversation, ConversationSummary } from '../../models/conversation'
import { apiRequest } from './client'
import { mapConversation, mapConversationSummary, mapMessage } from './mappers'
import type {
  ApiConversation,
  ApiConversationSummary,
  ApiSendMessageResponse,
} from './types'

export async function listConversationSummaries(): Promise<ConversationSummary[]> {
  const data = await apiRequest<ApiConversationSummary[]>('/conversations')
  return data.map(mapConversationSummary)
}

export async function getConversation(id: string): Promise<Conversation> {
  const data = await apiRequest<ApiConversation>(`/conversations/${id}`)
  return mapConversation(data)
}

export async function createConversation(greeting = 'Hello.'): Promise<Conversation> {
  const data = await apiRequest<ApiConversation>('/conversations', {
    method: 'POST',
    body: JSON.stringify({ greeting }),
  })
  return mapConversation(data)
}

export interface SendMessageResult {
  userMessage: ChatMessage
  assistantMessage: ChatMessage
}

export async function sendMessage(
  conversationId: string,
  content: string,
): Promise<SendMessageResult> {
  const data = await apiRequest<ApiSendMessageResponse>(
    `/conversations/${conversationId}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({ content }),
    },
  )
  return {
    userMessage: mapMessage(data.userMessage),
    assistantMessage: mapMessage(data.assistantMessage),
  }
}
