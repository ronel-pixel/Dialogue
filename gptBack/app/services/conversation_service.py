"""Conversation use cases — orchestrates repository, OpenAI, and API mapping."""

import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.errors.codes import ErrorCode
from app.models.db_models import MessageAuthor
from app.models.schemas import (
    ConversationSchema,
    ConversationSummarySchema,
    CreateConversationRequest,
    SendMessageResponse,
)
from app.repositories.conversation_repository import ConversationRepository
from app.services.openai_service import OpenAIService
from app.utils.conversation_text import derive_preview_from_content, derive_title_from_contents
from app.utils.mappers import conversation_to_schema, message_to_schema


def _utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class ConversationService:
    def __init__(
        self,
        repository: ConversationRepository | None = None,
        openai_service: OpenAIService | None = None,
    ) -> None:
        self._repository = repository or ConversationRepository()
        self._openai = openai_service

    def _openai_service(self, settings) -> OpenAIService:
        if self._openai is None:
            return OpenAIService(settings)
        return self._openai

    def list_summaries(self, db: Session) -> list[ConversationSummarySchema]:
        rows = self._repository.list_summaries(db)
        summaries: list[ConversationSummarySchema] = []

        for row in rows:
            conversation = row.conversation
            title = conversation.title or derive_title_from_contents(
                first_user_content=row.first_human_content,
                first_assistant_content=None,
            )
            summaries.append(
                ConversationSummarySchema(
                    id=conversation.id,
                    title=title,
                    preview=derive_preview_from_content(row.last_message_content),
                    messageCount=row.message_count,
                    updatedAt=conversation.updated_at,
                )
            )
        return summaries

    def get_conversation(self, db: Session, conversation_id: str) -> ConversationSchema:
        conversation = self._repository.get_by_id(db, conversation_id)
        if conversation is None:
            raise AppError(
                ErrorCode.CONVERSATION_NOT_FOUND,
                details={"conversationId": conversation_id},
            )
        return conversation_to_schema(conversation)

    def create_conversation(
        self,
        db: Session,
        body: CreateConversationRequest,
    ) -> ConversationSchema:
        now = _utc_now()
        conversation_id = str(uuid.uuid4())

        try:
            conversation = self._repository.create_conversation(
                db,
                conversation_id=conversation_id,
                title=None,
                created_at=now,
                updated_at=now,
            )

            if body.greeting:
                self._repository.add_message(
                    db,
                    conversation_id=conversation_id,
                    sequence_number=1,
                    author=MessageAuthor.assistant,
                    content=body.greeting,
                    sent_at=now,
                )

            db.commit()
            db.refresh(conversation)
            # Reload messages for a consistent ordered list.
            loaded = self._repository.get_by_id(db, conversation_id)
            assert loaded is not None
            return conversation_to_schema(loaded)
        except Exception:
            db.rollback()
            raise

    def send_message(
        self,
        db: Session,
        conversation_id: str,
        content: str,
        settings,
    ) -> SendMessageResponse:
        conversation = self._repository.get_by_id(db, conversation_id)
        if conversation is None:
            raise AppError(
                ErrorCode.CONVERSATION_NOT_FOUND,
                details={"conversationId": conversation_id},
            )

        trimmed = content.strip()
        if not trimmed:
            raise AppError(ErrorCode.MESSAGE_EMPTY)

        now = _utc_now()
        openai = self._openai_service(settings)

        try:
            human_seq = self._repository.get_next_sequence_number(db, conversation_id)
            human_message = self._repository.add_message(
                db,
                conversation_id=conversation_id,
                sequence_number=human_seq,
                author=MessageAuthor.human,
                content=trimmed,
                sent_at=now,
            )

            history = self._repository.get_messages_ordered(db, conversation_id)
            assistant_text = openai.complete(history)

            assistant_seq = human_seq + 1
            assistant_message = self._repository.add_message(
                db,
                conversation_id=conversation_id,
                sequence_number=assistant_seq,
                author=MessageAuthor.assistant,
                content=assistant_text,
                sent_at=now,
            )

            # Set title from the first user message (frontend behaviour).
            human_count = self._repository.count_human_messages(db, conversation_id)
            title_update: str | None = None
            if human_count == 1:
                title_update = derive_title_from_contents(
                    first_user_content=trimmed,
                    first_assistant_content=None,
                )

            self._repository.update_conversation(
                db,
                conversation,
                title=title_update,
                updated_at=now,
            )

            db.commit()
            db.refresh(human_message)
            db.refresh(assistant_message)

            return SendMessageResponse(
                userMessage=message_to_schema(human_message),
                assistantMessage=message_to_schema(assistant_message),
            )
        except Exception:
            db.rollback()
            raise
