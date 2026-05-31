"""Title and preview helpers — mirrors gptFront conversationHistoryService logic."""


def truncate(text: str, max_length: int) -> str:
    trimmed = text.strip()
    if len(trimmed) <= max_length:
        return trimmed
    return f"{trimmed[:max_length].rstrip()}…"


def derive_title_from_contents(
    *,
    first_user_content: str | None,
    first_assistant_content: str | None,
) -> str:
    if first_user_content:
        return truncate(first_user_content, 52)
    if first_assistant_content:
        return truncate(first_assistant_content, 52)
    return "Untitled dialogue"


def derive_preview_from_content(last_message_content: str | None) -> str:
    if not last_message_content:
        return ""
    return truncate(last_message_content, 72)
