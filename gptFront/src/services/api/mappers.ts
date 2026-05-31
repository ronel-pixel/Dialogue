import type { ChatMessage } from '../../models/chat'
import type { Conversation, ConversationSummary } from '../../models/conversation'
import type {
  ApiChatMessage,
  ApiConversation,
  ApiConversationSummary,
} from './types'

export function mapMessage(dto: ApiChatMessage): ChatMessage {
  return {
    id: dto.id,
    role: dto.role,
    content: dto.content,
    timestamp: new Date(dto.timestamp),
  }
}

export function mapConversation(dto: ApiConversation): Conversation {
  return {
    id: dto.id,
    title: dto.title,
    messages: dto.messages.map(mapMessage),
    createdAt: new Date(dto.createdAt),
    updatedAt: new Date(dto.updatedAt),
  }
}

export function mapConversationSummary(dto: ApiConversationSummary): ConversationSummary {
  return {
    id: dto.id,
    title: dto.title,
    preview: dto.preview,
    messageCount: dto.messageCount,
    updatedAt: new Date(dto.updatedAt),
  }
}
