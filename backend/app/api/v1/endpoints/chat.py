# app/api/v1/endpoints/chat.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID
from app.core.database import get_db
from app.repositories.chat_repository import ChatSessionRepository, ChatMessageRepository
from app.repositories.user_repository import UserRepository
from app.services.chat_service import ChatService
from app.schemas.chat import (
    ChatSessionCreate, ChatSessionResponse, ChatSessionUpdate,
    ChatMessageResponse, ChatRequest, ChatResponse
)

router = APIRouter()

@router.post("/sessions", response_model=ChatSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_chat_session(
    session_data: ChatSessionCreate,
    db: AsyncSession = Depends(get_db)
):
    """Crear una nueva sesión de chat"""
    session_repo = ChatSessionRepository(db)
    message_repo = ChatMessageRepository(db)
    user_repo = UserRepository(db)
    chat_service = ChatService(session_repo, message_repo, user_repo)
    
    session = await chat_service.create_session(
        user_id=session_data.user_id,
        title=session_data.title
    )
    return session

@router.get("/sessions/user/{user_id}", response_model=List[ChatSessionResponse])
async def get_user_sessions(
    user_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Obtener todas las sesiones de un usuario"""
    session_repo = ChatSessionRepository(db)
    message_repo = ChatMessageRepository(db)
    user_repo = UserRepository(db)
    chat_service = ChatService(session_repo, message_repo, user_repo)
    
    sessions = await chat_service.get_user_sessions(user_id)
    return sessions

@router.get("/sessions/{session_id}", response_model=ChatSessionResponse)
async def get_session(
    session_id: UUID,
    user_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Obtener una sesión específica"""
    session_repo = ChatSessionRepository(db)
    message_repo = ChatMessageRepository(db)
    user_repo = UserRepository(db)
    chat_service = ChatService(session_repo, message_repo, user_repo)
    
    session = await chat_service.get_session(session_id, user_id)
    return session

@router.put("/sessions/{session_id}", response_model=ChatSessionResponse)
async def update_session(
    session_id: UUID,
    session_data: ChatSessionUpdate,
    user_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Actualizar una sesión"""
    session_repo = ChatSessionRepository(db)
    message_repo = ChatMessageRepository(db)
    user_repo = UserRepository(db)
    chat_service = ChatService(session_repo, message_repo, user_repo)
    
    # Verificar acceso
    await chat_service.get_session(session_id, user_id)
    
    # Actualizar
    updated_session = await session_repo.update(session_id, **session_data.model_dump(exclude_unset=True))
    if not updated_session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sesión no encontrada"
        )
    return updated_session

@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_session(
    session_id: UUID,
    user_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Eliminar una sesión"""
    session_repo = ChatSessionRepository(db)
    message_repo = ChatMessageRepository(db)
    user_repo = UserRepository(db)
    chat_service = ChatService(session_repo, message_repo, user_repo)
    
    await chat_service.delete_session(session_id, user_id)

@router.get("/sessions/{session_id}/messages", response_model=List[ChatMessageResponse])
async def get_session_messages(
    session_id: UUID,
    user_id: UUID,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """Obtener mensajes de una sesión"""
    session_repo = ChatSessionRepository(db)
    message_repo = ChatMessageRepository(db)
    user_repo = UserRepository(db)
    chat_service = ChatService(session_repo, message_repo, user_repo)
    
    messages = await chat_service.get_session_messages(session_id, user_id, skip, limit)
    return messages

@router.post("/messages", response_model=ChatResponse)
async def send_message(
    chat_request: ChatRequest,
    user_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Enviar un mensaje"""
    session_repo = ChatSessionRepository(db)
    message_repo = ChatMessageRepository(db)
    user_repo = UserRepository(db)
    chat_service = ChatService(session_repo, message_repo, user_repo)
    
    response = await chat_service.send_message(chat_request, user_id)
    return response