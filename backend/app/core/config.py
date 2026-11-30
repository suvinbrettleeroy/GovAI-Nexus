"""
GovAI Nexus - Backend Configuration
Defines application settings and environment configurations using Pydantic Settings.
Supports both individual POSTGRES_* variables (docker-compose) and a full DATABASE_URL override.
"""
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import model_validator


class Settings(BaseSettings):
    PROJECT_NAME: str = "GovAI Nexus"
    PROJECT_TITLE: str = "AI-Powered GovTech & Digital Governance Platform"
    API_V1_STR: str = "/api/v1"

    # Secret key — MUST be overridden in production via env or vault
    SECRET_KEY: str = ""
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    ALGORITHM: str = "HS256"

    # --- PostgreSQL connection (individual fields, matching docker-compose env vars) ---
    POSTGRES_SERVER: str = "localhost"
    POSTGRES_PORT: int = 5432
    POSTGRES_DB: str = "govai_nexus"
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = ""

    # Optional full override — if set, individual POSTGRES_* fields are ignored
    DATABASE_URL: Optional[str] = None
    DATABASE_ECHO: bool = False

    # Redis Cache & Broker
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_PASSWORD: Optional[str] = None

    # Vector Search & Embeddings
    EMBEDDING_MODEL_NAME: str = "BAAI/bge-m3"
    VECTOR_DIMENSION: int = 1024

    # LLM & AI Providers
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    DEFAULT_LLM_MODEL: str = "gemini-2.5-flash"

    # ── File Storage ────────────────────────────────────────────────────────────
    # Private upload directory — must NOT be inside frontend/public or static
    UPLOAD_DIR: str = "backend/data/uploads"
    MAX_UPLOAD_SIZE_BYTES: int = 5 * 1024 * 1024  # 5 MB

    # ── Malware Scanning ────────────────────────────────────────────────────────
    # Set to True only when ClamAV (clamd) is confirmed running and reachable
    MALWARE_SCAN_ENABLED: bool = False
    CLAMD_HOST: str = "127.0.0.1"
    CLAMD_PORT: int = 3310
    CLAMD_TIMEOUT: int = 30  # seconds

    # ── Rate Limiting ────────────────────────────────────────────────────────────
    RATE_LIMIT_LOGIN_MAX: int = 5
    RATE_LIMIT_LOGIN_WINDOW_MINUTES: int = 15
    RATE_LIMIT_REGISTER_MAX: int = 3
    RATE_LIMIT_REGISTER_WINDOW_MINUTES: int = 60
    RATE_LIMIT_UPLOAD_MAX: int = 20
    RATE_LIMIT_UPLOAD_WINDOW_MINUTES: int = 60
    RATE_LIMIT_AI_MAX: int = 30
    RATE_LIMIT_AI_WINDOW_MINUTES: int = 60
    # Optional Redis URL for distributed rate limiting; in-memory used when empty
    REDIS_RATE_LIMIT_URL: str = ""

    # Server Ports
    FRONTEND_PORT: int = 4000
    SERVER_PORT: int = 8080

    # Environment
    ENVIRONMENT: str = "development"

    # Security & CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:4000",
        "http://127.0.0.1:4000",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "https://ais-dev-dvh5k4jnlhe7b35pfttg7c-16986016494.asia-southeast1.run.app",
        "https://ais-pre-dvh5k4jnlhe7b35pfttg7c-16986016494.asia-southeast1.run.app",
    ]

    # Primary Geographical Scope
    DEFAULT_STATE: str = "Tamil Nadu"
    SUPPORTED_LANGUAGES: List[str] = ["en", "ta"]

    @model_validator(mode="after")
    def build_database_url(self) -> "Settings":
        """
        Resolves the DATABASE_URL in priority order:
          1. Explicit DATABASE_URL env var (SQLite or PostgreSQL)
          2. If POSTGRES_SERVER is overridden from default, build postgresql+asyncpg://
          3. Fall back to local SQLite for zero-config development
        """
        if not self.DATABASE_URL:
            if self.POSTGRES_SERVER != "localhost":
                # Explicit PostgreSQL server configured
                self.DATABASE_URL = (
                    f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
                    f"@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
                )
            else:
                # Default: local SQLite for development
                self.DATABASE_URL = "sqlite+aiosqlite:///./backend/data/govai_nexus.db"
        return self

    @property
    def async_database_url(self) -> str:
        """Normalizes the database URL to the correct async driver scheme."""
        url = self.DATABASE_URL or ""
        if url.startswith("postgresql://"):
            return url.replace("postgresql://", "postgresql+asyncpg://", 1)
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+asyncpg://", 1)
        # sqlite+aiosqlite://, postgresql+asyncpg://, and other explicit schemes pass through
        return url

    @property
    def is_sqlite(self) -> bool:
        """True when the configured database is SQLite."""
        return self.async_database_url.startswith("sqlite")

    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=".env",
        env_file_encoding="utf-8",
    )


settings = Settings()
