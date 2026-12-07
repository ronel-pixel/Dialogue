import hashlib
import re
from functools import lru_cache
from typing import Annotated

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.core.database import get_db
from app.repositories.conversation_repository import ConversationRepository
from app.services.conversation_service import ConversationService


@lru_cache
def _conversation_service() -> ConversationService:
    return ConversationService()


def get_conversation_service(
    settings: Annotated[Settings, Depends(get_settings)],
    demo_session: Annotated[str | None, Header(alias="X-Demo-Session")] = None,
) -> ConversationService:
    if not settings.demo_mode:
        return _conversation_service()
    if demo_session is None or re.fullmatch(r"[0-9a-f]{64}", demo_session) is None:
        raise HTTPException(status_code=400, detail="A valid demo session is required.")
    owner_hash = hashlib.sha256(demo_session.encode("ascii")).hexdigest()
    return ConversationService(repository=ConversationRepository(owner_hash))


DbSession = Annotated[Session, Depends(get_db)]
AppSettings = Annotated[Settings, Depends(get_settings)]
ConversationServiceDep = Annotated[ConversationService, Depends(get_conversation_service)]
