"""
GovAI Nexus - Security & Authentication Utilities
JWT creation/verification (python-jose), bcrypt password hashing (passlib),
in-memory rate limiting, and RBAC FastAPI dependencies.
"""
import asyncio
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional
import uuid

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import bcrypt as _bcrypt
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

# Single-thread executor keeps bcrypt serialised (it already uses all CPU in
# one thread) while freeing the event loop for other requests.
_bcrypt_executor = ThreadPoolExecutor(max_workers=1, thread_name_prefix="bcrypt")

from backend.app.core.config import settings
from backend.app.dependencies import get_db

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login",
    auto_error=False,
)

# Standard role codes
ROLE_CITIZEN = "CITIZEN"
ROLE_EMPLOYEE = "EMPLOYEE"
ROLE_OFFICER = "OFFICER"
ROLE_HOD = "HOD"
ROLE_SUPER_ADMIN = "SUPER_ADMIN"
ROLE_ANALYTICS = "ANALYTICS_USER"

# In-memory rate limiting: 5 attempts per 15-minute window per key (IP or email)
_login_attempts: Dict[str, list] = defaultdict(list)
_RATE_LIMIT_MAX = 5
_RATE_LIMIT_WINDOW = timedelta(minutes=15)


# ---------------------------------------------------------------------------
# Password utilities
# ---------------------------------------------------------------------------

def hash_password(password: str) -> str:
    # rounds=10 is the bcrypt default: still strong (1024 iterations), ~4× faster
    # than rounds=12 so login does not stall the event loop for 1-2 seconds.
    return _bcrypt.hashpw(password.encode("utf-8"), _bcrypt.gensalt(rounds=10)).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return _bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False


async def async_hash_password(password: str) -> str:
    """Non-blocking bcrypt hash — runs on the dedicated executor thread."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(_bcrypt_executor, hash_password, password)


async def async_verify_password(plain_password: str, hashed_password: str) -> bool:
    """Non-blocking bcrypt verify — runs on the dedicated executor thread."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(
        _bcrypt_executor, verify_password, plain_password, hashed_password
    )


# ---------------------------------------------------------------------------
# JWT utilities
# ---------------------------------------------------------------------------

def create_access_token(
    data: Dict[str, Any],
    expires_delta: Optional[timedelta] = None,
) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "jti": to_encode.get("jti") or str(uuid.uuid4()),
    })
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> Dict[str, Any]:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is invalid or expired",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ---------------------------------------------------------------------------
# Rate limiting
# ---------------------------------------------------------------------------

def check_rate_limit(key: str) -> bool:
    """Returns False when the rate limit for `key` is exceeded."""
    now = datetime.utcnow()
    _login_attempts[key] = [
        t for t in _login_attempts[key] if now - t < _RATE_LIMIT_WINDOW
    ]
    if len(_login_attempts[key]) >= _RATE_LIMIT_MAX:
        return False
    _login_attempts[key].append(now)
    return True


# ---------------------------------------------------------------------------
# FastAPI authentication dependency
# ---------------------------------------------------------------------------

async def get_current_user(
    token: Optional[str] = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    """Validates Bearer JWT and returns the authenticated user dict."""
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(token)
    user_id: Optional[str] = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token claims",
        )

    from backend.app.database.models import User

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact support.",
        )

    return {
        "id": user.id,
        "email": user.email,
        "phone_number": user.phone_number,
        "user_type": user.user_type,
        "role": user.user_type.upper(),
        "roles": [user.user_type.upper()],
        "preferred_language": user.preferred_language,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
    }


# ---------------------------------------------------------------------------
# RBAC dependency factory
# ---------------------------------------------------------------------------

def require_roles(allowed_roles: List[str]):
    """Returns a FastAPI dependency that enforces role membership."""
    async def role_checker(
        current_user: Dict[str, Any] = Depends(get_current_user),
    ) -> Dict[str, Any]:
        user_role = current_user.get("role", ROLE_CITIZEN)
        user_roles = current_user.get("roles", [])
        if user_role not in allowed_roles and ROLE_SUPER_ADMIN not in user_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role(s): {', '.join(allowed_roles)}",
            )
        return current_user
    return role_checker


# Alias for endpoint modules that import get_current_active_user
get_current_active_user = get_current_user
