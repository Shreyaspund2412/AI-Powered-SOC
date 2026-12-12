"""Database seed orchestration."""

from app.core.logging import logger
from app.services.users import init_seed_users


async def seed_all() -> None:
    """Seeds initial database collections on startup."""
    logger.info("Running startup seed sequence...")
    await init_seed_users()
