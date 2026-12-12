from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.core.config import settings
from app.core.deps import get_current_user
from app.core.rate_limit import login_rate_limiter
from app.core.security import create_access_token, verify_password
from app.models.user import LoginRequest, TokenResponse, UserResponse
from app.services.audit import log_action
from app.services.users import get_user_by_email, update_last_login

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _extract_client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    if request.client and request.client.host:
        return request.client.host
    return "127.0.0.1"


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate User & Issue JWT",
    description="Authenticates email/password, enforces per-IP rate limiting and 5-failure lockout (10 min), and returns JWT plus user profile.",
)
async def login(request: Request, payload: LoginRequest) -> TokenResponse:
    client_ip = _extract_client_ip(request)

    allowed, retry_after, reason = login_rate_limiter.check_ip_allowed(client_ip)
    if not allowed:
        await log_action(
            user=str(payload.email),
            action="LOGIN_BLOCKED",
            entity="auth",
            entity_id=None,
            after={"ip": client_ip, "retry_after_seconds": retry_after, "reason": reason},
            ip_address=client_ip,
        )
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=reason,
            headers={"Retry-After": str(retry_after)},
        )

    user = await get_user_by_email(str(payload.email))
    if user is None or not verify_password(payload.password, user.hashed_password):
        failures = login_rate_limiter.record_failure(client_ip)
        await log_action(
            user=str(payload.email),
            action="LOGIN_FAILED",
            entity="auth",
            entity_id=user.id if user else None,
            after={"ip": client_ip, "consecutive_failures": failures},
            ip_address=client_ip,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.active:
        await log_action(
            user=user,
            action="LOGIN_INACTIVE_REJECTED",
            entity="auth",
            entity_id=user.id,
            ip_address=client_ip,
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated.",
        )

    login_rate_limiter.record_success(client_ip)
    await update_last_login(user)

    access_token = create_access_token(
        subject=str(user.email),
        role=user.role,
        extra_claims={"uid": user.id, "name": user.name},
    )

    user_response = UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        active=user.active,
        created_at=user.created_at,
        last_login=user.last_login,
        demo=True,
    )

    await log_action(
        user=user_response,
        action="LOGIN_SUCCESS",
        entity="auth",
        entity_id=user.id,
        after={"ip": client_ip},
        ip_address=client_ip,
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=settings.JWT_EXPIRE_MINUTES * 60,
        user=user_response,
        demo=True,
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get Current Authenticated User",
    description="Returns the profile for the authenticated Bearer JWT holder.",
)
async def read_current_user(
    current_user: UserResponse = Depends(get_current_user),
) -> UserResponse:
    return current_user
