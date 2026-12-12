from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/sources", tags=["Log Sources"])


@router.get("/status")
async def sources_status() -> Dict[str, Any]:
    return {"module": "sources", "status": "skeleton", "demo": True}
