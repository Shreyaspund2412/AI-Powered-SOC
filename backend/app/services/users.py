import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from app.core.config import settings
from app.core.logging import logger
from app.core.security import get_password_hash
from app.db.mongo import get_database
from app.models.user import UserCreate, UserInDB, UserListResponse, UserResponse, UserRole, UserUpdate
from app.services.audit import log_action

# In-memory user store keyed by lowercase email for standalone/test runs
_in_memory_users: Dict[str, UserInDB] = {}


def _to_user_response(user: UserInDB) -> UserResponse:
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        active=user.active,
        created_at=user.created_at,
        last_login=user.last_login,
        demo=True,
    )


def _build_seed_users_from_env() -> List[UserInDB]:
    """
    Constructs the three seed users (analyst, senior_analyst, admin) reading
    passwords strictly from environment variables (never hardcoded).
    """
    seed_specs: List[Tuple[str, str, str, UserRole, Optional[str]]] = [
        ("usr-admin-01", "Admin Commander", "admin@ai-soc.corp", "admin", settings.SEED_ADMIN_PASSWORD),
        ("usr-senior-01", "Sarah Connor", "senior@ai-soc.corp", "senior_analyst", settings.SEED_SENIOR_PASSWORD),
        ("usr-analyst-01", "Alex Mercer", "analyst@ai-soc.corp", "analyst", settings.SEED_ANALYST_PASSWORD),
    ]

    users: List[UserInDB] = []
    now = datetime.now(timezone.utc)
    for uid, name, email, role, raw_password in seed_specs:
        if not raw_password:
            logger.warning(f"Skipping seed user '{email}': password environment variable not configured.")
            continue
        users.append(
            UserInDB(
                id=uid,
                name=name,
                email=email,
                hashed_password=get_password_hash(raw_password),
                role=role,
                active=True,
                created_at=now,
            )
        )
    return users


def ensure_seed_users_in_memory() -> None:
    """Ensures seed users exist in the in-memory store without re-hashing on every lookup."""
    if _in_memory_users:
        return
    for user in _build_seed_users_from_env():
        _in_memory_users[str(user.email).lower()] = user


# Populate on module import so ASGI tests work even when lifespan is not invoked
ensure_seed_users_in_memory()


async def init_seed_users() -> None:
    """Seeds the three RBAC users into MongoDB (if absent) and memory."""
    ensure_seed_users_in_memory()

    db = get_database()
    if db is None:
        return

    try:
        users_col = db["users"]
        await users_col.create_index("email", unique=True)
        for user in _in_memory_users.values():
            existing = await users_col.find_one({"email": str(user.email).lower()})
            if not existing:
                doc = user.model_dump()
                doc["email"] = str(user.email).lower()
                doc["_id"] = user.id
                await users_col.insert_one(doc)
                logger.info(f"Seeded user {user.email} ({user.role}) in MongoDB.")
    except Exception as exc:
        logger.warning(f"Could not seed users in MongoDB ({exc}); in-memory store remains active.")


async def get_user_by_email(email: str) -> Optional[UserInDB]:
    """Fetches a user record by email address."""
    clean_email = email.strip().lower()
    db = get_database()
    if db is not None:
        try:
            doc = await db["users"].find_one({"email": clean_email})
            if doc:
                doc["id"] = str(doc.pop("_id", doc.get("id")))
                return UserInDB(**doc)
        except Exception as exc:
            logger.warning(f"MongoDB user lookup by email failed ({exc}); using memory fallback.")

    ensure_seed_users_in_memory()
    return _in_memory_users.get(clean_email)


async def get_user_by_id(user_id: str) -> Optional[UserInDB]:
    """Fetches a user record by unique identifier."""
    db = get_database()
    if db is not None:
        try:
            doc = await db["users"].find_one({"$or": [{"_id": user_id}, {"id": user_id}]})
            if doc:
                doc["id"] = str(doc.pop("_id", doc.get("id")))
                return UserInDB(**doc)
        except Exception as exc:
            logger.warning(f"MongoDB user lookup by id failed ({exc}); using memory fallback.")

    ensure_seed_users_in_memory()
    for user in _in_memory_users.values():
        if user.id == user_id:
            return user
    return None


async def update_last_login(user: UserInDB) -> None:
    """Updates last_login timestamp in both MongoDB (if active) and in-memory store."""
    now = datetime.now(timezone.utc)
    user.last_login = now
    _in_memory_users[str(user.email).lower()] = user

    db = get_database()
    if db is not None:
        try:
            await db["users"].update_one({"_id": user.id}, {"$set": {"last_login": now}})
        except Exception as exc:
            logger.warning(f"Failed to update last_login in MongoDB: {exc}")


async def list_users_service(
    role: Optional[UserRole] = None,
    active: Optional[bool] = None,
    page: int = 1,
    limit: int = 50,
) -> UserListResponse:
    """Lists users with optional role/active filtering and pagination."""
    skip = (page - 1) * limit
    db = get_database()

    if db is not None:
        query: Dict[str, Any] = {}
        if role is not None:
            query["role"] = role
        if active is not None:
            query["active"] = active
        try:
            total = await db["users"].count_documents(query)
            cursor = db["users"].find(query).sort("created_at", -1).skip(skip).limit(limit)
            items: List[UserResponse] = []
            async for doc in cursor:
                doc["id"] = str(doc.pop("_id", doc.get("id")))
                items.append(_to_user_response(UserInDB(**doc)))
            return UserListResponse(items=items, total=total, page=page, limit=limit, demo=True)
        except Exception as exc:
            logger.warning(f"MongoDB user listing failed ({exc}); using memory fallback.")

    ensure_seed_users_in_memory()
    filtered = list(_in_memory_users.values())
    if role is not None:
        filtered = [u for u in filtered if u.role == role]
    if active is not None:
        filtered = [u for u in filtered if u.active == active]

    filtered.sort(key=lambda u: u.created_at, reverse=True)
    total = len(filtered)
    paged = filtered[skip : skip + limit]
    return UserListResponse(
        items=[_to_user_response(u) for u in paged],
        total=total,
        page=page,
        limit=limit,
        demo=True,
    )


async def create_user_service(
    payload: UserCreate,
    actor: UserResponse,
    ip_address: Optional[str] = None,
) -> UserResponse:
    """Creates a new user account and records USER_CREATED in the audit log."""
    clean_email = str(payload.email).strip().lower()
    existing = await get_user_by_email(clean_email)
    if existing is not None:
        raise ValueError(f"User with email '{clean_email}' already exists.")

    new_user = UserInDB(
        id=f"usr-{uuid.uuid4().hex[:10]}",
        name=payload.name.strip(),
        email=clean_email,
        hashed_password=get_password_hash(payload.password),
        role=payload.role,
        active=payload.active,
        created_at=datetime.now(timezone.utc),
    )

    _in_memory_users[clean_email] = new_user

    db = get_database()
    if db is not None:
        try:
            doc = new_user.model_dump()
            doc["email"] = clean_email
            doc["_id"] = new_user.id
            await db["users"].insert_one(doc)
        except Exception as exc:
            logger.warning(f"MongoDB create user failed ({exc}); kept in memory.")

    await log_action(
        user=actor,
        action="USER_CREATED",
        entity="user",
        entity_id=new_user.id,
        before=None,
        after={"name": new_user.name, "email": clean_email, "role": new_user.role, "active": new_user.active},
        ip_address=ip_address,
    )
    return _to_user_response(new_user)


async def update_user_service(
    user_id: str,
    payload: UserUpdate,
    actor: UserResponse,
    ip_address: Optional[str] = None,
) -> Optional[UserResponse]:
    """Updates user fields (role, name, active, password) and writes before/after audit log."""
    target = await get_user_by_id(user_id)
    if target is None:
        return None

    before_snapshot = {
        "name": target.name,
        "role": target.role,
        "active": target.active,
    }

    updates: Dict[str, Any] = {}
    if payload.name is not None:
        target.name = payload.name.strip()
        updates["name"] = target.name
    if payload.role is not None:
        target.role = payload.role
        updates["role"] = target.role
    if payload.active is not None:
        target.active = payload.active
        updates["active"] = target.active
    if payload.password is not None:
        target.hashed_password = get_password_hash(payload.password)
        updates["hashed_password"] = target.hashed_password

    _in_memory_users[str(target.email).lower()] = target

    db = get_database()
    if db is not None and updates:
        try:
            await db["users"].update_one({"_id": target.id}, {"$set": updates})
        except Exception as exc:
            logger.warning(f"MongoDB update user failed ({exc}); updated in memory.")

    after_snapshot = {
        "name": target.name,
        "role": target.role,
        "active": target.active,
        "password_changed": payload.password is not None,
    }
    await log_action(
        user=actor,
        action="USER_UPDATED",
        entity="user",
        entity_id=target.id,
        before=before_snapshot,
        after=after_snapshot,
        ip_address=ip_address,
    )
    return _to_user_response(target)


async def delete_user_service(
    user_id: str,
    actor: UserResponse,
    ip_address: Optional[str] = None,
) -> Optional[UserResponse]:
    """Deletes a user account and writes USER_DELETED to the audit log."""
    target = await get_user_by_id(user_id)
    if target is None:
        return None

    if target.id == actor.id:
        raise ValueError("Administrators cannot delete their own active account.")

    before_snapshot = {
        "name": target.name,
        "email": str(target.email),
        "role": target.role,
        "active": target.active,
    }

    _in_memory_users.pop(str(target.email).lower(), None)

    db = get_database()
    if db is not None:
        try:
            await db["users"].delete_one({"_id": target.id})
        except Exception as exc:
            logger.warning(f"MongoDB delete user failed ({exc}); removed from memory.")

    await log_action(
        user=actor,
        action="USER_DELETED",
        entity="user",
        entity_id=target.id,
        before=before_snapshot,
        after=None,
        ip_address=ip_address,
    )
    return _to_user_response(target)
