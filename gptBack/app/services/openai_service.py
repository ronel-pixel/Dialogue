"""OpenAI Chat Completions — builds context from stored messages."""

from openai import APIError, OpenAI, OpenAIError

from app.config import Settings
from app.core.exceptions import AppError
from app.errors.codes import ErrorCode
from app.models.db_models import Message, MessageAuthor


class OpenAIService:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._client: OpenAI | None = None

    def _get_client(self) -> OpenAI:
        if not self._settings.openai_api_key:
            raise AppError(ErrorCode.OPENAI_NOT_CONFIGURED)
        if self._client is None:
            self._client = OpenAI(api_key=self._settings.openai_api_key)
        return self._client

    def _messages_to_api(self, messages: list[Message]) -> list[dict[str, str]]:
        """Map DB rows to OpenAI chat roles (human → user, assistant → assistant)."""
        limit = self._settings.openai_max_context_messages
        recent = messages[-limit:] if limit > 0 else messages

        payload: list[dict[str, str]] = [
            {"role": "system", "content": self._settings.openai_system_prompt},
        ]
        for message in recent:
            role = "user" if message.author == MessageAuthor.human else "assistant"
            payload.append({"role": role, "content": message.content})
        return payload

    def complete(self, messages: list[Message]) -> str:
        if self._settings.demo_mode:
            return "This is a sample reply from the Dialogue demo."

        client = self._get_client()
        try:
            response = client.chat.completions.create(
                model=self._settings.openai_model,
                messages=self._messages_to_api(messages),
            )
        except (OpenAIError, APIError) as exc:
            raise AppError(ErrorCode.OPENAI_UNAVAILABLE) from exc

        choice = response.choices[0].message.content
        if not choice or not choice.strip():
            raise AppError(ErrorCode.OPENAI_EMPTY_RESPONSE)
        return choice.strip()
