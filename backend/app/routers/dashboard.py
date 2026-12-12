from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/status")
async def dashboard_status() -> Dict[str, Any]:
    return {"module": "dashboard", "status": "skeleton", "demo": True}
