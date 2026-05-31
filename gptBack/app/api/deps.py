from functools import lru_cache
from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.core.database import get_db
from app.services.conversation_service import ConversationService


@lru_cache
def _conversation_service() -> ConversationService:
    return ConversationService()


def get_conversation_service() -> ConversationService:
    return _conversation_service()


DbSession = Annotated[Session, Depends(get_db)]
AppSettings = Annotated[Settings, Depends(get_settings)]
ConversationServiceDep = Annotated[ConversationService, Depends(get_conversation_service)]
