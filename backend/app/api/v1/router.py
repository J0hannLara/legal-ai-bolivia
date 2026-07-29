# app/api/v1/router.py
from fastapi import APIRouter
from app.api.v1.endpoints import users, chat, documents

# Crear el router principal de la API v1
api_router = APIRouter()

# Registrar los routers de cada módulo
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
api_router.include_router(documents.router, prefix="/documents", tags=["documents"])