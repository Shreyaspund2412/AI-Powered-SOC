from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/phishing", tags=["Phishing"])


@router.get("/status")
async def phishing_status() -> Dict[str, Any]:
    return {"module": "phishing", "status": "skeleton", "demo": True}
