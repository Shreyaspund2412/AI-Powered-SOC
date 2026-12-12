from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, Query

from app.core.deps import require_role
from app.models.audit import AuditLogListResponse
from app.models.user import UserResponse
from app.services.audit import query_audit_logs

router = APIRouter(prefix="/audit", tags=["Audit Log"])


@router.get(
    "",
    response_model=AuditLogListResponse,
    summary="Query Audit Log (Admin & Senior Analyst)",
    description="Returns paginated, filterable entries from the append-only audit_log collection.",
)
async def get_audit_logs(
    action: Optional[str] = Query(None, description="Filter by action name (e.g., LOGIN_SUCCESS, USER_CREATED)"),
    entity: Optional[str] = Query(None, description="Filter by target entity (e.g., auth, user, incident)"),
    user_email: Optional[str] = Query(None, description="Filter by actor email"),
    start_date: Optional[datetime] = Query(None, description="Filter entries on or after ISO timestamp"),
    end_date: Optional[datetime] = Query(None, description="Filter entries on or before ISO timestamp"),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    current_user: UserResponse = Depends(require_role("admin", "senior_analyst")),
) -> AuditLogListResponse:
    return await query_audit_logs(
        action=action,
        entity=entity,
        user_email=user_email,
        start_date=start_date,
        end_date=end_date,
        page=page,
        limit=limit,
    )
