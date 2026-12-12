from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.get("/status")
async def incidents_status() -> Dict[str, Any]:
    return {"module": "incidents", "status": "skeleton", "demo": True}
