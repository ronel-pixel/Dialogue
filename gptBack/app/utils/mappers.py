"""Map SQLAlchemy models to API schemas (DB author ↔ frontend role)."""

from app.models.db_models import Conversation, Message, MessageAuthor
from app.models.schemas import ChatMessageSchema, ChatRole, ConversationSchema
from app.utils.conversation_text import derive_title_from_contents


def message_author_to_role(author: MessageAuthor) -> ChatRole:
    if author == MessageAuthor.human:
        return ChatRole.user
    return ChatRole.assistant


def message_to_schema(message: Message) -> ChatMessageSchema:
    return ChatMessageSchema(
        id=str(message.id),
        role=message_author_to_role(message.author),
        content=message.content,
        timestamp=message.sent_at,
    )


def conversation_to_schema(conversation: Conversation) -> ConversationSchema:
    messages = list(conversation.messages)
    first_user = next((m.content for m in messages if m.author == MessageAuthor.human), None)
    first_assistant = next(
        (m.content for m in messages if m.author == MessageAuthor.assistant),
        None,
    )
    title = conversation.title or derive_title_from_contents(
        first_user_content=first_user,
        first_assistant_content=first_assistant,
    )
    return ConversationSchema(
        id=conversation.id,
        title=title,
        messages=[message_to_schema(m) for m in messages],
        createdAt=conversation.created_at,
        updatedAt=conversation.updated_at,
    )
