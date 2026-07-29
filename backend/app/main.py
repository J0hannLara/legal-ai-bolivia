# app/main.py
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from app.core.config import settings
from app.api.v1.router import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manejar eventos de inicio y cierre"""
    print("🚀 Iniciando Legal AI Bolivia...")
    print(f"📚 Base de datos: {settings.DB_DATABASE}")
    print(f"🔧 Modo debug: {settings.DEBUG}")
    yield
    print("👋 Cerrando Legal AI Bolivia...")

# Crear aplicación FastAPI
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Plataforma de IA para consultas legales en Bolivia",
    lifespan=lifespan,
    docs_url="/api/docs" if settings.DEBUG else None,
    redoc_url="/api/redoc" if settings.DEBUG else None,
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.DEBUG else ["https://tu-dominio.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers
app.include_router(api_router, prefix="/api/v1")

@app.get("/")
async def root():
    """Endpoint raíz"""
    return JSONResponse({
        "message": f"¡Bienvenido a {settings.APP_NAME}!",
        "version": settings.APP_VERSION,
        "docs": "/api/docs" if settings.DEBUG else None
    })

@app.get("/health")
async def health_check():
    """Verificar estado del servicio"""
    return JSONResponse({
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION
    })