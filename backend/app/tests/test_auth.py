import time
import httpx
import pytest

from app.core.config import settings
from app.core.rate_limit import LoginRateLimiter


async def _login(client: httpx.AsyncClient, email: str, password: str, ip: str = "10.10.10.1") -> httpx.Response:
    return await client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
        headers={"X-Forwarded-For": ip},
    )


async def test_login_success_returns_token_and_user(async_client: httpx.AsyncClient) -> None:
    """Verifies seeded analyst, senior_analyst, and admin can authenticate using env passwords."""
    accounts = [
        ("analyst@ai-soc.corp", settings.SEED_ANALYST_PASSWORD, "analyst"),
        ("senior@ai-soc.corp", settings.SEED_SENIOR_PASSWORD, "senior_analyst"),
        ("admin@ai-soc.corp", settings.SEED_ADMIN_PASSWORD, "admin"),
    ]
    for idx, (email, password, expected_role) in enumerate(accounts):
        assert password, f"Seed password env var missing for {expected_role}"
        resp = await _login(async_client, email, password, ip=f"10.0.0.{idx + 1}")
        assert resp.status_code == 200
        data = resp.json()
        assert data["token_type"] == "bearer"
        assert isinstance(data["access_token"], str) and len(data["access_token"]) > 20
        assert data["user"]["email"] == email
        assert data["user"]["role"] == expected_role
        assert "hashed_password" not in data["user"]
        assert data["demo"] is True


async def test_login_failure_invalid_credentials(async_client: httpx.AsyncClient) -> None:
    """Verifies invalid credentials return standardized 401 error payload."""
    resp = await _login(async_client, "analyst@ai-soc.corp", "WrongPassword!", ip="10.0.1.10")
    assert resp.status_code == 401
    body = resp.json()
    assert body["code"] == "HTTP_401"
    assert "Invalid" in body["detail"]

    resp_unknown = await _login(async_client, "unknown@ai-soc.corp", "AnyPassword123!", ip="10.0.1.11")
    assert resp_unknown.status_code == 401
    assert resp_unknown.json()["code"] == "HTTP_401"


async def test_get_me_authenticated_and_unauthenticated(async_client: httpx.AsyncClient) -> None:
    """Verifies GET /api/auth/me requires valid JWT and returns user object."""
    unauth = await async_client.get("/api/auth/me")
    assert unauth.status_code == 401

    login_resp = await _login(async_client, "analyst@ai-soc.corp", settings.SEED_ANALYST_PASSWORD or "", ip="10.0.2.1")
    token = login_resp.json()["access_token"]

    me_resp = await async_client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    me_data = me_resp.json()
    assert me_data["email"] == "analyst@ai-soc.corp"
    assert me_data["role"] == "analyst"


async def test_login_lockout_after_five_failures(async_client: httpx.AsyncClient) -> None:
    """Verifies IP is locked out for 10 minutes after 5 consecutive login failures."""
    attacker_ip = "203.0.113.55"
    for attempt in range(5):
        resp = await _login(async_client, "admin@ai-soc.corp", f"bad-pass-{attempt}", ip=attacker_ip)
        assert resp.status_code == 401

    # 6th attempt from same IP must be blocked even with valid password
    blocked_resp = await _login(
        async_client,
        "admin@ai-soc.corp",
        settings.SEED_ADMIN_PASSWORD or "",
        ip=attacker_ip,
    )
    assert blocked_resp.status_code == 429
    assert blocked_resp.json()["code"] == "HTTP_429"
    retry_after = int(blocked_resp.headers.get("retry-after", "0"))
    assert 590 <= retry_after <= 600

    # Different IP is unaffected
    other_ip_resp = await _login(
        async_client,
        "admin@ai-soc.corp",
        settings.SEED_ADMIN_PASSWORD or "",
        ip="203.0.113.56",
    )
    assert other_ip_resp.status_code == 200


def test_rate_limiter_lockout_duration_ten_minutes() -> None:
    """Verifies unit lockout lasts 600 seconds (10 minutes) and automatically lifts afterward."""
    limiter = LoginRateLimiter(max_failures=5, lockout_seconds=600)
    t0 = 1000.0
    for _ in range(5):
        limiter.record_failure("192.0.2.99", now=t0)

    allowed_during, retry_after, _ = limiter.check_ip_allowed("192.0.2.99", now=t0 + 599)
    assert allowed_during is False
    assert retry_after == 1

    allowed_after, _, _ = limiter.check_ip_allowed("192.0.2.99", now=t0 + 601)
    assert allowed_after is True


async def test_role_enforcement_rbac(async_client: httpx.AsyncClient) -> None:
    """Verifies require_role protects /api/users (admin only) and /api/audit (admin & senior_analyst)."""
    analyst_login = await _login(async_client, "analyst@ai-soc.corp", settings.SEED_ANALYST_PASSWORD or "", ip="10.0.3.1")
    analyst_headers = {"Authorization": f"Bearer {analyst_login.json()['access_token']}"}

    senior_login = await _login(async_client, "senior@ai-soc.corp", settings.SEED_SENIOR_PASSWORD or "", ip="10.0.3.2")
    senior_headers = {"Authorization": f"Bearer {senior_login.json()['access_token']}"}

    admin_login = await _login(async_client, "admin@ai-soc.corp", settings.SEED_ADMIN_PASSWORD or "", ip="10.0.3.3")
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    # Analyst cannot access /api/users or /api/audit
    assert (await async_client.get("/api/users", headers=analyst_headers)).status_code == 403
    assert (await async_client.get("/api/audit", headers=analyst_headers)).status_code == 403

    # Senior analyst CAN access /api/audit, CANNOT access /api/users
    assert (await async_client.get("/api/audit", headers=senior_headers)).status_code == 200
    assert (await async_client.get("/api/users", headers=senior_headers)).status_code == 403

    # Admin CAN access both
    assert (await async_client.get("/api/users", headers=admin_headers)).status_code == 200
    assert (await async_client.get("/api/audit", headers=admin_headers)).status_code == 200


async def test_admin_user_crud_and_audit_log(async_client: httpx.AsyncClient) -> None:
    """Verifies Admin user CRUD operations and filtered/paginated audit trail."""
    admin_login = await _login(async_client, "admin@ai-soc.corp", settings.SEED_ADMIN_PASSWORD or "", ip="10.0.4.1")
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    # Create
    create_resp = await async_client.post(
        "/api/users",
        json={
            "name": "Temp Responder",
            "email": "temp.responder@ai-soc.corp",
            "role": "analyst",
            "active": True,
            "password": "TempStrongPassword123!",
        },
        headers=admin_headers,
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    user_id = created["id"]
    assert created["role"] == "analyst"

    # Read
    get_resp = await async_client.get(f"/api/users/{user_id}", headers=admin_headers)
    assert get_resp.status_code == 200
    assert get_resp.json()["email"] == "temp.responder@ai-soc.corp"

    # Update role
    update_resp = await async_client.patch(
        f"/api/users/{user_id}",
        json={"role": "senior_analyst", "active": False},
        headers=admin_headers,
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["role"] == "senior_analyst"
    assert update_resp.json()["active"] is False

    # Delete
    del_resp = await async_client.delete(f"/api/users/{user_id}", headers=admin_headers)
    assert del_resp.status_code == 200

    # Confirm deleted
    assert (await async_client.get(f"/api/users/{user_id}", headers=admin_headers)).status_code == 404

    # Audit log checks: filter & pagination
    audit_resp = await async_client.get(
        "/api/audit?entity=user&action=USER_UPDATED&page=1&limit=10",
        headers=admin_headers,
    )
    assert audit_resp.status_code == 200
    audit_data = audit_resp.json()
    assert audit_data["total"] >= 1
    latest = audit_data["items"][0]
    assert latest["action"] == "USER_UPDATED"
    assert latest["entity_id"] == user_id
    assert latest["before"]["role"] == "analyst"
    assert latest["after"]["role"] == "senior_analyst"
    assert latest["demo"] is True
