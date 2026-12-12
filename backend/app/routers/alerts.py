from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("/status")
async def alerts_status() -> Dict[str, Any]:
    return {"module": "alerts", "status": "skeleton", "demo": True}
