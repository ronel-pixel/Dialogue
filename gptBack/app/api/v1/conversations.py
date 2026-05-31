"""REST routes for conversations and chat messages (Recommendation A)."""

from fastapi import APIRouter

from app.api.deps import AppSettings, ConversationServiceDep, DbSession
from app.models.schemas import (
    ConversationSchema,
    ConversationSummarySchema,
    CreateConversationRequest,
    SendMessageRequest,
    SendMessageResponse,
)

router = APIRouter(prefix="/conversations", tags=["conversations"])


@router.get("", response_model=list[ConversationSummarySchema])
def list_conversations(
    db: DbSession,
    service: ConversationServiceDep,
) -> list[ConversationSummarySchema]:
    """List conversations (summary only — no full message bodies)."""
    return service.list_summaries(db)


@router.get("/{conversation_id}", response_model=ConversationSchema)
def get_conversation(
    conversation_id: str,
    db: DbSession,
    service: ConversationServiceDep,
) -> ConversationSchema:
    """Return one conversation with all messages in sequence order."""
    return service.get_conversation(db, conversation_id)


@router.post("", response_model=ConversationSchema, status_code=201)
def create_conversation(
    body: CreateConversationRequest,
    db: DbSession,
    service: ConversationServiceDep,
) -> ConversationSchema:
    """Create a new conversation; optional assistant greeting (default 'Hello.')."""
    return service.create_conversation(db, body)


@router.post("/{conversation_id}/messages", response_model=SendMessageResponse)
def send_message(
    conversation_id: str,
    body: SendMessageRequest,
    db: DbSession,
    service: ConversationServiceDep,
    settings: AppSettings,
) -> SendMessageResponse:
    """
    Persist the user message, call OpenAI with full history, persist and return
    both the user message and the assistant reply.
    """
    return service.send_message(db, conversation_id, body.content, settings)
