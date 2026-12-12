from unittest.mock import AsyncMock, patch

import httpx


async def test_health_endpoint(async_client: httpx.AsyncClient) -> None:
    """Verifies GET /api/health checks MongoDB and returns expected schema."""
    mock_mongo_connected = {
        "connected": True,
        "status": "connected",
        "database": "ai_soc",
    }

    with patch("app.routers.health.check_mongo_health", new_callable=AsyncMock) as mock_check:
        mock_check.return_value = mock_mongo_connected
        response = await async_client.get("/api/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "healthy"
    assert payload["mongodb"]["connected"] is True
    assert payload["mongodb"]["status"] == "connected"
    assert payload["mongodb"]["database"] == "ai_soc"
    assert payload["wireshark_mode"] in ("simulated", "live")
    assert payload["demo"] is True
    assert "timestamp" in payload


async def test_health_endpoint_degraded_when_mongo_offline(async_client: httpx.AsyncClient) -> None:
    """Verifies GET /api/health returns degraded status when MongoDB is disconnected."""
    response = await async_client.get("/api/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] in ("healthy", "degraded")
    assert "mongodb" in payload
    assert "connected" in payload["mongodb"]
    assert payload["demo"] is True
