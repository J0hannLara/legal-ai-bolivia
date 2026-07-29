# app/core/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import sessionmaker, declarative_base
from typing import AsyncGenerator
from app.core.config import settings, get_database_url, get_database_url_sync

# ============================================
# CONFIGURACIÓN SÍNCRONA (para Alembic y scripts)
# ============================================
sync_engine = create_engine(
    get_database_url_sync(),
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    echo=False
)

SyncSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=sync_engine
)

# ============================================
# CONFIGURACIÓN ASÍNCRONA (para FastAPI)
# ============================================
async_engine = create_async_engine(
    get_database_url(),
    echo=settings.DEBUG,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    pool_recycle=3600,
)

AsyncSessionLocal = async_sessionmaker(
    async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

# ============================================
# BASE DE MODELOS
# ============================================
Base = declarative_base()

# Naming conventions para constraints
convention = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s"
}

Base.metadata.naming_convention = convention

# ============================================
# DEPENDENCIAS PARA FASTAPI
# ============================================

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency para obtener sesión asíncrona de base de datos"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

def get_sync_db():
    """Dependency para obtener sesión síncrona (para scripts)"""
    db = SyncSessionLocal()
    try:
        yield db
    finally:
        db.close()

# ============================================
# FUNCIÓN PARA INICIALIZAR LA BASE DE DATOS
# ============================================

async def init_db():
    """Crear todas las tablas en la base de datos"""
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

def init_db_sync():
    """Crear todas las tablas (versión síncrona)"""
    Base.metadata.create_all(bind=sync_engine)