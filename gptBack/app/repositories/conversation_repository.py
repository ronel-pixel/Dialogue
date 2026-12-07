"""Data access for conversations and messages — no business rules here."""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session, selectinload

from app.models.db_models import Conversation, DemoConversationOwner, Message, MessageAuthor


@dataclass(frozen=True)
class ConversationSummaryRow:
    conversation: Conversation
    message_count: int
    last_message_content: str | None
    first_human_content: str | None


class ConversationRepository:
    def __init__(self, owner_hash: str | None = None) -> None:
        self._owner_hash = owner_hash

    def _scope(self, stmt):
        if self._owner_hash is None:
            return stmt
        return stmt.where(exists().where(
            DemoConversationOwner.conversation_id == Conversation.id,
            DemoConversationOwner.owner_hash == self._owner_hash,
        ))

    def get_by_id(self, db: Session, conversation_id: str) -> Conversation | None:
        stmt = (
            select(Conversation)
            .where(Conversation.id == conversation_id)
            .options(selectinload(Conversation.messages))
        )
        return db.scalars(self._scope(stmt)).first()

    def list_summaries(self, db: Session) -> list[ConversationSummaryRow]:
        # Only conversations that contain at least one user (human) message — matches frontend.
        human_exists = exists().where(
            Message.conversation_id == Conversation.id,
            Message.author == MessageAuthor.human,
        )

        message_count_sq = (
            select(func.count(Message.id))
            .where(Message.conversation_id == Conversation.id)
            .correlate(Conversation)
            .scalar_subquery()
        )

        last_content_sq = (
            select(Message.content)
            .where(Message.conversation_id == Conversation.id)
            .order_by(Message.sequence_number.desc())
            .limit(1)
            .correlate(Conversation)
            .scalar_subquery()
        )

        first_human_sq = (
            select(Message.content)
            .where(
                Message.conversation_id == Conversation.id,
                Message.author == MessageAuthor.human,
            )
            .order_by(Message.sequence_number.asc())
            .limit(1)
            .correlate(Conversation)
            .scalar_subquery()
        )

        stmt = (
            select(
                Conversation,
                message_count_sq.label("message_count"),
                last_content_sq.label("last_content"),
                first_human_sq.label("first_human_content"),
            )
            .where(human_exists)
            .order_by(Conversation.updated_at.desc())
        )

        rows: list[ConversationSummaryRow] = []
        for conversation, message_count, last_content, first_human in db.execute(self._scope(stmt)).all():
            rows.append(
                ConversationSummaryRow(
                    conversation=conversation,
                    message_count=int(message_count or 0),
                    last_message_content=last_content,
                    first_human_content=first_human,
                )
            )
        return rows

    def create_conversation(
        self,
        db: Session,
        *,
        conversation_id: str,
        title: str | None,
        created_at: datetime,
        updated_at: datetime,
    ) -> Conversation:
        conversation = Conversation(
            id=conversation_id,
            title=title,
            created_at=created_at,
            updated_at=updated_at,
        )
        db.add(conversation)
        db.flush()
        if self._owner_hash is not None:
            db.add(DemoConversationOwner(conversation_id=conversation_id, owner_hash=self._owner_hash))
        return conversation

    def add_message(
        self,
        db: Session,
        *,
        conversation_id: str,
        sequence_number: int,
        author: MessageAuthor,
        content: str,
        sent_at: datetime,
    ) -> Message:
        message = Message(
            conversation_id=conversation_id,
            sequence_number=sequence_number,
            author=author,
            content=content,
            sent_at=sent_at,
        )
        db.add(message)
        db.flush()
        return message

    def get_messages_ordered(self, db: Session, conversation_id: str) -> list[Message]:
        stmt = (
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.sequence_number.asc())
        )
        return list(db.scalars(stmt).all())

    def get_next_sequence_number(self, db: Session, conversation_id: str) -> int:
        stmt = select(func.coalesce(func.max(Message.sequence_number), 0)).where(
            Message.conversation_id == conversation_id
        )
        current_max = db.scalar(stmt) or 0
        return int(current_max) + 1

    def count_human_messages(self, db: Session, conversation_id: str) -> int:
        stmt = select(func.count(Message.id)).where(
            Message.conversation_id == conversation_id,
            Message.author == MessageAuthor.human,
        )
        return int(db.scalar(stmt) or 0)

    def update_conversation(
        self,
        db: Session,
        conversation: Conversation,
        *,
        title: str | None = None,
        updated_at: datetime,
    ) -> Conversation:
        conversation.updated_at = updated_at
        if title is not None:
            conversation.title = title
        db.add(conversation)
        db.flush()
        return conversation
