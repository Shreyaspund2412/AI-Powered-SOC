import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Union

from app.core.logging import logger
from app.db.mongo import get_database
from app.models.audit import AuditLogEntry, AuditLogListResponse
from app.models.user import UserInDB, UserResponse

# In-memory append-only store used when MongoDB is offline/disabled in tests
_in_memory_audit_logs: List[Dict[str, Any]] = []


async def log_action(
    user: Union[UserResponse, UserInDB, Dict[str, Any], str],
    action: str,
    entity: str,
    entity_id: Optional[str] = None,
    before: Optional[Dict[str, Any]] = None,
    after: Optional[Dict[str, Any]] = None,
    ip_address: Optional[str] = None,
) -> AuditLogEntry:
    """
    Append-only audit logging service for state-changing actions.
    Writes (who, when, what, before, after) to the `audit_log` collection.
    """
    if isinstance(user, (UserResponse, UserInDB)):
        user_email = str(user.email)
        user_role = str(user.role)
    elif isinstance(user, dict):
        user_email = str(user.get("email", "system@ai-soc.local"))
        user_role = str(user.get("role", "system"))
    else:
        user_email = str(user)
        user_role = "anonymous"

    entry_id = f"aud-{uuid.uuid4().hex[:12]}"
    entry_data: Dict[str, Any] = {
        "id": entry_id,
        "timestamp": datetime.now(timezone.utc),
        "user_email": user_email,
        "user_role": user_role,
        "action": action,
        "entity": entity,
        "entity_id": entity_id,
        "before": before,
        "after": after,
        "ip_address": ip_address,
        "demo": True,
    }

    db = get_database()
    if db is not None:
        try:
            doc = dict(entry_data)
            doc["_id"] = entry_id
            await db["audit_log"].insert_one(doc)
        except Exception as exc:
            logger.warning(f"Audit log MongoDB insert failed ({exc}); stored in memory.")
            _in_memory_audit_logs.append(entry_data)
    else:
        _in_memory_audit_logs.append(entry_data)

    logger.info(
        f"Audit recorded: {action} on {entity}:{entity_id or '-'}",
        extra={"extra_fields": {"actor": user_email, "role": user_role, "action": action}},
    )
    return AuditLogEntry(**entry_data)


async def query_audit_logs(
    action: Optional[str] = None,
    entity: Optional[str] = None,
    user_email: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    page: int = 1,
    limit: int = 50,
) -> AuditLogListResponse:
    """Queries the append-only audit log with filtering and pagination."""
    skip = (page - 1) * limit
    db = get_database()

    if db is not None:
        query: Dict[str, Any] = {}
        if action:
            query["action"] = action
        if entity:
            query["entity"] = entity
        if user_email:
            query["user_email"] = user_email.strip().lower()
        if start_date or end_date:
            ts_filter: Dict[str, Any] = {}
            if start_date:
                ts_filter["$gte"] = start_date
            if end_date:
                ts_filter["$lte"] = end_date
            query["timestamp"] = ts_filter

        try:
            total = await db["audit_log"].count_documents(query)
            cursor = db["audit_log"].find(query).sort("timestamp", -1).skip(skip).limit(limit)
            items: List[AuditLogEntry] = []
            async for doc in cursor:
                doc["id"] = str(doc.pop("_id", doc.get("id", "")))
                items.append(AuditLogEntry(**doc))
            return AuditLogListResponse(items=items, total=total, page=page, limit=limit, demo=True)
        except Exception as exc:
            logger.warning(f"Audit log MongoDB query failed ({exc}); falling back to memory.")

    filtered = list(_in_memory_audit_logs)
    if action:
        filtered = [item for item in filtered if item.get("action") == action]
    if entity:
        filtered = [item for item in filtered if item.get("entity") == entity]
    if user_email:
        email_target = user_email.strip().lower()
        filtered = [item for item in filtered if str(item.get("user_email", "")).lower() == email_target]
    if start_date:
        filtered = [item for item in filtered if item["timestamp"] >= start_date]
    if end_date:
        filtered = [item for item in filtered if item["timestamp"] <= end_date]

    filtered.sort(key=lambda item: item["timestamp"], reverse=True)
    total = len(filtered)
    paged = filtered[skip : skip + limit]
    return AuditLogListResponse(
        items=[AuditLogEntry(**item) for item in paged],
        total=total,
        page=page,
        limit=limit,
        demo=True,
    )


def clear_in_memory_audit_logs() -> None:
    """Clears in-memory audit store (for test isolation)."""
    _in_memory_audit_logs.clear()
