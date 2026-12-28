import logging
import os
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("gradfund.config")

ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").lower()

DATABASE_URL: str = os.getenv("DATABASE_URL", "")

GEMINI_API_KEY: str | None = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")

_DEFAULT_DEV_SECRET = "dev-only-gradfund-secret-change-in-production"
JWT_SECRET_KEY: str = (
    os.getenv("JWT_SECRET_KEY")
    or os.getenv("SECRET_KEY")
    or _DEFAULT_DEV_SECRET
)

if JWT_SECRET_KEY == _DEFAULT_DEV_SECRET:
    if ENVIRONMENT == "production":
        raise RuntimeError(
            "JWT_SECRET_KEY environment variable must be set in production."
        )
    logger.warning(
        "Using fallback development JWT_SECRET_KEY. Set JWT_SECRET_KEY in backend/.env."
    )

JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
)

_RAW_CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
CORS_ORIGINS: list[str] = [
    origin.strip()
    for origin in _RAW_CORS_ORIGINS.split(",")
    if origin.strip()
]
