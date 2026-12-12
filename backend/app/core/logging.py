import json
import logging
import sys
from datetime import datetime, timezone
from typing import Any, Dict

from app.core.config import settings


class StructuredJSONFormatter(logging.Formatter):
    """Formats log records as single-line structured JSON objects."""

    def format(self, record: logging.LogRecord) -> str:
        log_payload: Dict[str, Any] = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }

        if record.exc_info:
            log_payload["exception"] = self.formatException(record.exc_info)

        extra_fields = getattr(record, "extra_fields", None)
        if isinstance(extra_fields, dict):
            log_payload.update(extra_fields)

        return json.dumps(log_payload, default=str)


def setup_logging() -> logging.Logger:
    """Configures structured application logging."""
    app_logger = logging.getLogger("ai_soc")
    app_logger.setLevel(logging.DEBUG if settings.DEBUG else logging.INFO)
    app_logger.propagate = False

    if not app_logger.handlers:
        stream_handler = logging.StreamHandler(sys.stdout)
        stream_handler.setFormatter(StructuredJSONFormatter())
        app_logger.addHandler(stream_handler)

    return app_logger


logger = setup_logging()
