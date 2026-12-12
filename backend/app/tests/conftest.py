import os
from typing import AsyncGenerator
from unittest.mock import AsyncMock, patch

import httpx
import pytest
import pytest_asyncio

# Ensure required environment variables exist even when .env is absent in CI
os.environ.setdefault("JWT_SECRET", "pytest-jwt-secret-key-minimum-32-chars-long")
os.environ.setdefault("ENVIRONMENT", "testing")
os.environ.setdefault("SEED_ADMIN_PASSWORD", "AdminPassword123!")
os.environ.setdefault("SEED_SENIOR_PASSWORD", "SeniorAnalyst123!")
os.environ.setdefault("SEED_ANALYST_PASSWORD", "AnalystPassword123!")

from app.core.config import settings
from app.core.rate_limit import login_rate_limiter
from app.main import app

settings.MONGO_TIMEOUT_MS = 150


@pytest.fixture(autouse=True)
def bypass_live_mongo_on_lifespan():
    """Prevents live MongoDB connection attempts during isolated unit tests."""
    login_rate_limiter.reset()
    with patch("app.main.connect_to_mongo", new_callable=AsyncMock):
        yield
    login_rate_limiter.reset()


@pytest_asyncio.fixture
async def async_client() -> AsyncGenerator[httpx.AsyncClient, None]:
    """Provides an async HTTPX client bound directly to the FastAPI ASGI app."""
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client
