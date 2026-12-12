import json
from pathlib import Path
from typing import List, Literal, Optional, Union
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve backend/.env regardless of current working directory
_BACKEND_DIR = Path(__file__).resolve().parents[2]
_ENV_FILE = _BACKEND_DIR / ".env"


class Settings(BaseSettings):
    """Application settings loaded strictly from environment variables / .env file."""

    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE) if _ENV_FILE.exists() else ".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # General
    PROJECT_NAME: str = "AI-SOC: Intelligent Threat Detection & Incident Response"
    VERSION: str = "0.1.0"
    ENVIRONMENT: Literal["development", "testing", "production"] = "development"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api"
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # MongoDB
    MONGO_URI: str = "mongodb://localhost:27017"
    MONGO_DB_NAME: str = "ai_soc"
    MONGO_MAX_CONNECTIONS: int = 50
    MONGO_MIN_CONNECTIONS: int = 0
    MONGO_TIMEOUT_MS: int = 1500

    # Security & JWT (no secrets hardcoded; read from environment)
    JWT_SECRET: str = Field(..., min_length=16)
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440

    # Initial seed account credentials (read from environment; never hardcoded)
    SEED_ADMIN_PASSWORD: Optional[str] = None
    SEED_SENIOR_PASSWORD: Optional[str] = None
    SEED_ANALYST_PASSWORD: Optional[str] = None

    # CORS
    CORS_ORIGINS: Union[List[str], str] = ["http://localhost:5173"]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: Union[str, List[str]]) -> List[str]:
        if isinstance(value, str):
            stripped = value.strip()
            if stripped.startswith("[") and stripped.endswith("]"):
                try:
                    parsed = json.loads(stripped)
                    if isinstance(parsed, list):
                        return [str(item).strip() for item in parsed if str(item).strip()]
                except json.JSONDecodeError:
                    pass
            return [origin.strip() for origin in stripped.split(",") if origin.strip()]
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()]
        return ["http://localhost:5173"]

    # Machine Learning Models
    MODEL_PATH: str = "ml/models/best_detector.joblib"
    PHISHING_MODEL_PATH: str = "ml/models/phishing_model.joblib"
    METRICS_PATH: str = "ml/models/metrics.json"

    # Packet Capture Mode
    WIRESHARK_MODE: Literal["simulated", "live"] = "simulated"
    WIRESHARK_INTERFACE: str = ""

    # Decision Engine Weights: DS(s) = wSE * SE(s) - wBI * BI(s)
    DECISION_W_SE: float = 0.6
    DECISION_W_BI: float = 0.4
    DECISION_TAU: float = 0.5


settings = Settings()
