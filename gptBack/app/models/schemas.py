from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ChatRole(str, Enum):
    user = "user"
    assistant = "assistant"


class ChatMessageSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    role: ChatRole
    content: str
    timestamp: datetime


class ConversationSchema(BaseModel):
    id: str
    title: str
    messages: list[ChatMessageSchema]
    createdAt: datetime
    updatedAt: datetime


class ConversationSummarySchema(BaseModel):
    id: str
    title: str
    preview: str
    messageCount: int
    updatedAt: datetime


class CreateConversationRequest(BaseModel):
    """Optional opening line from the assistant (matches frontend 'Hello.')."""

    greeting: str | None = "Hello."

    @field_validator("greeting")
    @classmethod
    def strip_greeting(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        return stripped if stripped else None


class SendMessageRequest(BaseModel):
    content: str

    @field_validator("content")
    @classmethod
    def content_not_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Message cannot be empty")
        return stripped


class SendMessageResponse(BaseModel):
    userMessage: ChatMessageSchema
    assistantMessage: ChatMessageSchema
