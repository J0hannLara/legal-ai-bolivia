# app/repositories/chat_repository.py
from typing import Optional, List
from uuid import UUID
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.chat import ChatSession, ChatMessage, SessionStatus, MessageRole
from app.repositories.base import BaseRepository

class ChatSessionRepository(BaseRepository[ChatSession]):
    """Repository para sesiones de chat"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(ChatSession, db)
    
    async def get_by_user(self, user_id: UUID, status: Optional[SessionStatus] = None) -> List[ChatSession]:
        """Obtener sesiones de un usuario"""
        filters = {"user_id": user_id}
        if status:
            filters["status"] = status
        return await self.get_all(filters=filters, order_by="created_at", order_desc=True)
    
    async def get_active_sessions(self, user_id: UUID) -> List[ChatSession]:
        """Obtener sesiones activas de un usuario"""
        return await self.get_by_user(user_id, SessionStatus.ACTIVE)
    
    async def archive_session(self, session_id: UUID) -> Optional[ChatSession]:
        """Archivar una sesión"""
        return await self.update(session_id, status=SessionStatus.ARCHIVED)
    
    async def delete_session(self, session_id: UUID) -> bool:
        """Eliminar lógicamente una sesión"""
        return await self.update(session_id, status=SessionStatus.DELETED) is not None

class ChatMessageRepository(BaseRepository[ChatMessage]):
    """Repository para mensajes de chat"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(ChatMessage, db)
    
    async def get_by_session(
        self,
        session_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[ChatMessage]:
        """Obtener mensajes de una sesión"""
        return await self.get_all(
            filters={"session_id": session_id},
            order_by="created_at",
            order_desc=False,
            skip=skip,
            limit=limit
        )
    
    async def get_last_message(self, session_id: UUID) -> Optional[ChatMessage]:
        """Obtener el último mensaje de una sesión"""
        query = (
            select(ChatMessage)
            .where(ChatMessage.session_id == session_id)
            .order_by(desc(ChatMessage.created_at))
            .limit(1)
        )
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_user_messages(self, session_id: UUID) -> List[ChatMessage]:
        """Obtener solo mensajes de usuario de una sesión"""
        return await self.get_all(
            filters={"session_id": session_id, "role": MessageRole.USER},
            order_by="created_at",
            order_desc=False
        )
    
    async def get_assistant_messages(self, session_id: UUID) -> List[ChatMessage]:
        """Obtener solo mensajes del asistente de una sesión"""
        return await self.get_all(
            filters={"session_id": session_id, "role": MessageRole.ASSISTANT},
            order_by="created_at",
            order_desc=False
        )