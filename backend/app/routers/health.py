from fastapi import APIRouter, status

from app.core.config import settings
from app.db.mongo import check_mongo_health
from app.models.health import HealthCheckResponse, MongoHealthStatus

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    response_model=HealthCheckResponse,
    status_code=status.HTTP_200_OK,
    summary="System Health & MongoDB Probe",
    description="Checks backend readiness, MongoDB ping status, and configured packet capture mode.",
)
async def get_health() -> HealthCheckResponse:
    mongo_status_dict = await check_mongo_health()
    mongo_status = MongoHealthStatus(**mongo_status_dict)
    overall_status = "healthy" if mongo_status.connected else "degraded"

    return HealthCheckResponse(
        status=overall_status,
        version=settings.VERSION,
        environment=settings.ENVIRONMENT,
        mongodb=mongo_status,
        wireshark_mode=settings.WIRESHARK_MODE,
        demo=True,
    )
