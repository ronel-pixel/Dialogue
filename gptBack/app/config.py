from functools import lru_cache
from urllib.parse import quote_plus

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Dialogue API"
    debug: bool = False
    host: str = "127.0.0.1"
    port: int = 8000

    # Local MySQL — must match database/conversations.sql (database name: dialogue)
    mysql_host: str = "127.0.0.1"
    mysql_port: int = 3306
    mysql_user: str = "root"
    mysql_password: str = ""
    mysql_database: str = "dialogue"

    mysql_verify_tls: bool = False
    demo_mode: bool = False

    cors_origins: str = "http://127.0.0.1:5173,http://localhost:5173"

    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    openai_system_prompt: str = (
        "You are a thoughtful dialogue partner in a minimal chat interface. "
        "Reply concisely, with clarity and warmth. Stay in character as a conversational assistant."
    )
    openai_max_context_messages: int = 40

    @property
    def database_url(self) -> str:
        """SQLAlchemy URL built from MYSQL_* env vars (not stored in .env)."""
        encoded_password = quote_plus(self.mysql_password)
        return (
            f"mysql+pymysql://{quote_plus(self.mysql_user)}:{encoded_password}"
            f"@{self.mysql_host}:{self.mysql_port}/{self.mysql_database}"
            + ("?ssl_verify_cert=true&ssl_verify_identity=true" if self.mysql_verify_tls else "")
        )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
