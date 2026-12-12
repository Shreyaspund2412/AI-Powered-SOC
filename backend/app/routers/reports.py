from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/status")
async def reports_status() -> Dict[str, Any]:
    return {"module": "reports", "status": "skeleton", "demo": True}
