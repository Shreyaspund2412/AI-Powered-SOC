from datetime import datetime, timezone
from typing import Literal, Optional
from pydantic import BaseModel, Field


class MongoHealthStatus(BaseModel):
    connected: bool
    status: Literal["connected", "disconnected", "unreachable", "degraded"]
    database: str
    message: Optional[str] = None
    error: Optional[str] = None


class HealthCheckResponse(BaseModel):
    status: Literal["healthy", "degraded"]
    version: str
    environment: str
    mongodb: MongoHealthStatus
    wireshark_mode: Literal["simulated", "live"]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    demo: bool = True
