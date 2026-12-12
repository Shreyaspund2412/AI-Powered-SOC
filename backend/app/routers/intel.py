from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/intel", tags=["Threat Intelligence"])


@router.get("/status")
async def intel_status() -> Dict[str, Any]:
    return {"module": "intel", "status": "skeleton", "demo": True}
