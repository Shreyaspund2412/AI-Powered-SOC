from typing import Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/wireshark", tags=["Wireshark"])


@router.get("/status")
async def wireshark_status() -> Dict[str, Any]:
    return {"module": "wireshark", "status": "skeleton", "demo": True}
