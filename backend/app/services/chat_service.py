# app/services/chat_service.py
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime
from fastapi import HTTPException, status
from app.repositories.chat_repository import ChatSessionRepository, ChatMessageRepository
from app.repositories.user_repository import UserRepository
from app.schemas.chat import ChatRequest, ChatResponse
from app.models.chat import ChatSession, ChatMessage, SessionStatus, MessageRole

class ChatService:
    """Servicio para operaciones de chat"""
    
    def __init__(
        self,
        session_repo: ChatSessionRepository,
        message_repo: ChatMessageRepository,
        user_repo: UserRepository
    ):
        self.session_repo = session_repo
        self.message_repo = message_repo
        self.user_repo = user_repo
    
    async def create_session(self, user_id: UUID, title: Optional[str] = None) -> ChatSession:
        """Crear una nueva sesión de chat"""
        # Verificar que el usuario existe
        user = await self.user_repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado"
            )
        
        return await self.session_repo.create(
            user_id=user_id,
            title=title or f"Chat {datetime.now().strftime('%Y-%m-%d %H:%M')}"
        )
    
    async def get_session(self, session_id: UUID, user_id: UUID) -> ChatSession:
        """Obtener una sesión de chat con verificación de usuario"""
        session = await self.session_repo.get_by_id(session_id)
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Sesión no encontrada"
            )
        
        if session.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes acceso a esta sesión"
            )
        
        return session
    
    async def get_user_sessions(self, user_id: UUID) -> List[ChatSession]:
        """Obtener todas las sesiones de un usuario"""
        return await self.session_repo.get_active_sessions(user_id)
    
    async def archive_session(self, session_id: UUID, user_id: UUID) -> ChatSession:
        """Archivar una sesión"""
        await self.get_session(session_id, user_id)
        session = await self.session_repo.archive_session(session_id)
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Sesión no encontrada"
            )
        return session
    
    async def delete_session(self, session_id: UUID, user_id: UUID) -> bool:
        """Eliminar una sesión"""
        await self.get_session(session_id, user_id)
        return await self.session_repo.delete_session(session_id)
    
    async def get_session_messages(
        self,
        session_id: UUID,
        user_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[ChatMessage]:
        """Obtener mensajes de una sesión"""
        await self.get_session(session_id, user_id)
        return await self.message_repo.get_by_session(session_id, skip, limit)
    
    async def send_message(
        self,
        chat_request: ChatRequest,
        user_id: UUID
    ) -> ChatResponse:
        """Enviar un mensaje y obtener respuesta del asistente"""
        import time
        import uuid
        
        # Verificar usuario
        user = await self.user_repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado"
            )
        
        # Gestionar sesión
        session_id = chat_request.session_id
        if session_id:
            session = await self.get_session(session_id, user_id)
        else:
            session = await self.create_session(user_id)
        
        # Guardar mensaje del usuario
        user_message = await self.message_repo.create(
            session_id=session.id,
            role=MessageRole.USER,
            content=chat_request.message,
            model_name=chat_request.model_name
        )
        
        # Simular respuesta de IA (en producción, llamar a la API de IA)
        # Esto debe ser reemplazado con la integración real de IA
        start_time = time.time()
        response_content = self._generate_ai_response(chat_request.message)
        response_time = int((time.time() - start_time) * 1000)
        
        # Guardar respuesta del asistente
        assistant_message = await self.message_repo.create(
            session_id=session.id,
            role=MessageRole.ASSISTANT,
            content=response_content,
            model_name=chat_request.model_name or "gpt-3.5-turbo",
            tokens_input=len(chat_request.message.split()),
            tokens_output=len(response_content.split()),
            response_time_ms=response_time
        )
        
        return ChatResponse(
            session_id=session.id,
            message_id=assistant_message.id,
            response=response_content,
            model_name=assistant_message.model_name or "gpt-3.5-turbo",
            tokens_input=assistant_message.tokens_input or 0,
            tokens_output=assistant_message.tokens_output or 0,
            response_time_ms=assistant_message.response_time_ms or 0
        )
    
    def _generate_ai_response(self, message: str) -> str:
        """Simular respuesta de IA (placeholder)"""
        # Esto debe ser reemplazado con la integración real
        return f"Esta es una respuesta simulada para: '{message}'. En producción, aquí se integraría con el modelo de IA."