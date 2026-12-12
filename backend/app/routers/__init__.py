from app.routers.health import router as health_router
from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.audit import router as audit_router
from app.routers.dashboard import router as dashboard_router
from app.routers.alerts import router as alerts_router
from app.routers.incidents import router as incidents_router
from app.routers.responses import router as responses_router
from app.routers.intel import router as intel_router
from app.routers.analytics import router as analytics_router
from app.routers.mitre import router as mitre_router
from app.routers.reports import router as reports_router
from app.routers.sources import router as sources_router
from app.routers.settings import router as settings_router
from app.routers.wireshark import router as wireshark_router
from app.routers.phishing import router as phishing_router
from app.routers.ws import router as ws_router

__all__ = [
    "health_router",
    "auth_router",
    "users_router",
    "audit_router",
    "dashboard_router",
    "alerts_router",
    "incidents_router",
    "responses_router",
    "intel_router",
    "analytics_router",
    "mitre_router",
    "reports_router",
    "sources_router",
    "settings_router",
    "wireshark_router",
    "phishing_router",
    "ws_router",
]
