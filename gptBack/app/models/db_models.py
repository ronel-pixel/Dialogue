"""
SQLAlchemy models — columns match database/conversations.sql exactly.

conversations: id, title, created_at, updated_at
messages:      id, conversation_id, sequence_number, author, content, sent_at
"""

import enum
from datetime import datetime

from sqlalchemy import BigInteger, Enum, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.dialects.mysql import DATETIME, INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class MessageAuthor(str, enum.Enum):
    """MySQL ENUM('human', 'assistant')."""

    human = "human"
    assistant = "assistant"


class Conversation(Base):
    __tablename__ = "conversations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DATETIME(fsp=3), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DATETIME(fsp=3), nullable=False)

    messages: Mapped[list["Message"]] = relationship(
        back_populates="conversation",
        cascade="all, delete-orphan",
        order_by="Message.sequence_number",
    )


class Message(Base):
    __tablename__ = "messages"
    __table_args__ = (
        UniqueConstraint("conversation_id", "sequence_number", name="uq_messages_conversation_sequence"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    conversation_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("conversations.id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
    )
    sequence_number: Mapped[int] = mapped_column(INTEGER(unsigned=True), nullable=False)
    author: Mapped[MessageAuthor] = mapped_column(
        Enum(MessageAuthor, values_callable=lambda members: [member.value for member in members]),
        nullable=False,
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)
    sent_at: Mapped[datetime] = mapped_column(DATETIME(fsp=3), nullable=False)

    conversation: Mapped["Conversation"] = relationship(back_populates="messages")


class DemoConversationOwner(Base):
    __tablename__ = "demo_conversation_owners"

    conversation_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("conversations.id", ondelete="CASCADE"), primary_key=True
    )
    owner_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
