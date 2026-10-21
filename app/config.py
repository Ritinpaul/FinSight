from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration loaded from environment variables."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    app_name: str = "FinSight API"
    environment: str = "development"
    database_url: str = "postgresql://finsight:finsight@localhost:5432/finsight"
    max_validation_errors: int = 100
    rule_confidence_threshold: float = 0.8
    enable_llm_fallback: bool = True
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"


@lru_cache
def get_settings() -> Settings:
    return Settings()
