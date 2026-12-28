import logging
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """Return consistent JSON error payloads without leaking internal stack traces."""
    response = exception_handler(exc, context)
    if response is not None:
        return Response(
            {
                "success": False,
                "error": {
                    "status_code": response.status_code,
                    "details": response.data,
                },
            },
            status=response.status_code,
        )

    logger.exception("Unhandled server exception", exc_info=exc)
    return Response(
        {
            "success": False,
            "error": {
                "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "details": {"detail": "An unexpected server error occurred."},
            },
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
