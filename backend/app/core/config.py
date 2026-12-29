"""Application settings, loaded from environment variables / backend/.env.

Secrets live ONLY here (server side). Nothing in this file is ever sent to the browser.
"""
from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    environment: str = Field(default="development")  # development | test | production
    database_url: str = Field(default="postgresql+psycopg://guessworth:guessworth_dev@localhost:5432/guessworth")

    # Signs anonymous player tokens. MUST be long and random in production.
    secret_key: str = Field(default="")
    # Protects /api/admin/* endpoints. Sent by the admin in the X-Admin-Key header.
    admin_api_key: str = Field(default="")

    # Comma-separated list of allowed browser origins.
    cors_origins: str = Field(default="http://localhost:5173")
    frontend_url: str = Field(default="http://localhost:5173")

    # Daily game rolls over at midnight in this timezone.
    game_timezone: str = Field(default="UTC")
    items_per_game: int = Field(default=7)

    # Stripe (server side only). Leave empty to disable payments.
    stripe_secret_key: str = Field(default="")
    stripe_webhook_secret: str = Field(default="")
    stripe_price_id: str = Field(default="")

    # AI enrichment for the content pipeline. Leave empty to disable.
    ai_api_key: str = Field(default="")
    ai_model: str = Field(default="")

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    def validate_for_startup(self) -> None:
        """Fail fast on insecure configuration."""
        if len(self.secret_key) < 32:
            raise RuntimeError("SECRET_KEY must be set to a random string of at least 32 characters.")
        if self.is_production:
            if len(self.admin_api_key) < 32:
                raise RuntimeError("ADMIN_API_KEY must be at least 32 characters in production.")
            if any(o == "*" or o.startswith("http://") for o in self.cors_origin_list):
                raise RuntimeError("In production CORS_ORIGINS must be explicit https:// origins.")


@lru_cache
def get_settings() -> Settings:
    return Settings()
