from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/responses", tags=["Response Decisions"])


@router.get("/status")
async def responses_status() -> Dict[str, Any]:
    return {"module": "responses", "status": "skeleton", "demo": True}
