from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.core.deps import require_role
from app.models.user import UserCreate, UserListResponse, UserResponse, UserRole, UserUpdate
from app.services.users import (
    create_user_service,
    delete_user_service,
    get_user_by_id,
    list_users_service,
    update_user_service,
    _to_user_response,
)

router = APIRouter(prefix="/users", tags=["Users Management"])


def _client_ip(request: Request) -> str:
    return request.client.host if request.client else "127.0.0.1"


@router.get(
    "",
    response_model=UserListResponse,
    summary="List Users (Admin Only)",
)
async def list_users(
    role: Optional[UserRole] = Query(None),
    active: Optional[bool] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    current_user: UserResponse = Depends(require_role("admin")),
) -> UserListResponse:
    return await list_users_service(role=role, active=active, page=page, limit=limit)


@router.post(
    "",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create User (Admin Only)",
)
async def create_user(
    request: Request,
    payload: UserCreate,
    current_user: UserResponse = Depends(require_role("admin")),
) -> UserResponse:
    try:
        return await create_user_service(
            payload=payload,
            actor=current_user,
            ip_address=_client_ip(request),
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.get(
    "/{user_id}",
    response_model=UserResponse,
    summary="Get User by ID (Admin Only)",
)
async def get_user(
    user_id: str,
    current_user: UserResponse = Depends(require_role("admin")),
) -> UserResponse:
    user = await get_user_by_id(user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User '{user_id}' not found.")
    return _to_user_response(user)


@router.put(
    "/{user_id}",
    response_model=UserResponse,
    summary="Update User (Admin Only)",
)
@router.patch(
    "/{user_id}",
    response_model=UserResponse,
    summary="Partially Update User (Admin Only)",
)
async def update_user(
    request: Request,
    user_id: str,
    payload: UserUpdate,
    current_user: UserResponse = Depends(require_role("admin")),
) -> UserResponse:
    updated = await update_user_service(
        user_id=user_id,
        payload=payload,
        actor=current_user,
        ip_address=_client_ip(request),
    )
    if updated is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User '{user_id}' not found.")
    return updated


@router.delete(
    "/{user_id}",
    response_model=UserResponse,
    summary="Delete User (Admin Only)",
)
async def delete_user(
    request: Request,
    user_id: str,
    current_user: UserResponse = Depends(require_role("admin")),
) -> UserResponse:
    try:
        deleted = await delete_user_service(
            user_id=user_id,
            actor=current_user,
            ip_address=_client_ip(request),
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    if deleted is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User '{user_id}' not found.")
    return deleted
