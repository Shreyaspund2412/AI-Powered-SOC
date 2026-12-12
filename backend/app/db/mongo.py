import asyncio
import socket
from typing import Any, Dict, Optional
from urllib.parse import urlparse

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import settings
from app.core.logging import logger


class MongoManager:
    """Manages lifecycle of the Motor async MongoDB client and database reference."""

    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None


mongo_manager = MongoManager()


def _is_tcp_reachable(uri: str, timeout_sec: float = 0.25) -> bool:
    """Fast TCP probe to avoid slow OS socket timeouts when MongoDB is offline locally."""
    try:
        parsed = urlparse(uri)
        if parsed.scheme == "mongodb+srv":
            return True
        host_port = parsed.netloc.split("@")[-1].split(",")[0]
        if ":" in host_port:
            host, port_str = host_port.rsplit(":", 1)
            port = int(port_str)
        else:
            host = host_port or "localhost"
            port = 27017
        with socket.create_connection((host, port), timeout=timeout_sec):
            return True
    except Exception:
        return False


async def connect_to_mongo() -> None:
    """Initializes async Motor client and verifies connectivity with ping."""
    if not _is_tcp_reachable(settings.MONGO_URI):
        mongo_manager.client = None
        mongo_manager.db = None
        logger.warning(
            "MongoDB TCP endpoint is unreachable at startup; running in degraded mode.",
            extra={"extra_fields": {"mongo_db": settings.MONGO_DB_NAME}},
        )
        return

    try:
        mongo_manager.client = AsyncIOMotorClient(
            settings.MONGO_URI,
            maxPoolSize=settings.MONGO_MAX_CONNECTIONS,
            minPoolSize=settings.MONGO_MIN_CONNECTIONS,
            serverSelectionTimeoutMS=settings.MONGO_TIMEOUT_MS,
        )
        await asyncio.wait_for(
            mongo_manager.client.admin.command("ping"),
            timeout=settings.MONGO_TIMEOUT_MS / 1000.0,
        )
        mongo_manager.db = mongo_manager.client[settings.MONGO_DB_NAME]
        logger.info(
            "Connected to MongoDB successfully.",
            extra={"extra_fields": {"mongo_db": settings.MONGO_DB_NAME}},
        )
    except Exception as exc:
        if mongo_manager.client:
            mongo_manager.client.close()
        mongo_manager.client = None
        mongo_manager.db = None
        logger.warning(
            f"MongoDB connection unavailable ({exc}); running in degraded mode.",
            extra={"extra_fields": {"mongo_db": settings.MONGO_DB_NAME}},
        )


async def close_mongo_connection() -> None:
    """Closes the async Motor MongoDB client on shutdown."""
    if mongo_manager.client is not None:
        mongo_manager.client.close()
        mongo_manager.client = None
        mongo_manager.db = None
        logger.info("MongoDB connection closed.")


def get_database() -> Optional[AsyncIOMotorDatabase]:
    """Returns active database handle or None if disconnected."""
    return mongo_manager.db


async def check_mongo_health() -> Dict[str, Any]:
    """Performs an async ping check against MongoDB and returns status metadata."""
    if mongo_manager.client is None:
        return {
            "connected": False,
            "status": "disconnected",
            "database": settings.MONGO_DB_NAME,
            "message": "MongoDB client not connected",
        }

    try:
        result = await asyncio.wait_for(
            mongo_manager.client.admin.command("ping"),
            timeout=2.0,
        )
        ok = bool(result.get("ok", 0) == 1)
        return {
            "connected": ok,
            "status": "connected" if ok else "degraded",
            "database": settings.MONGO_DB_NAME,
        }
    except Exception as exc:
        return {
            "connected": False,
            "status": "unreachable",
            "database": settings.MONGO_DB_NAME,
            "error": str(exc),
        }
