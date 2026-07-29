# app/core/__init__.py
from app.core.config import settings
from app.core.database import Base, get_db, async_engine, sync_engine
from app.core.dependencies import (
    get_current_user,
    get_current_active_user,
    get_current_admin_user,
    get_current_lawyer_user,
    get_current_user_optional,
    require_roles,
    create_access_token,
    verify_token,
    get_token_data
)

__all__ = [
    "settings",
    "Base",
    "get_db",
    "async_engine",
    "sync_engine",
    "get_current_user",
    "get_current_active_user",
    "get_current_admin_user",
    "get_current_lawyer_user",
    "get_current_user_optional",
    "require_roles",
    "create_access_token",
    "verify_token",
    "get_token_data",
]