# app/models/chat.py
from sqlalchemy import Column, String, Text, Integer, Enum as SAEnum, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
from app.core.database import Base
import enum
import uuid

class SessionStatus(str, enum.Enum):
    """Estados de sesión de chat"""
    ACTIVE = "active"
    ARCHIVED = "archived"
    DELETED = "deleted"

class MessageRole(str, enum.Enum):
    """Roles de mensajes"""
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"

class ChatSession(BaseModel):
    """Modelo de sesión de chat"""
    __tablename__ = "chat_sessions"
    
    # Campos específicos
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=True)
    status = Column(SAEnum(SessionStatus), default=SessionStatus.ACTIVE, nullable=False)
    
    # Relaciones
    user = relationship("User", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan", order_by="ChatMessage.created_at")
    
    # Índices
    __table_args__ = (
        Index("ix_chat_sessions_user_status", "user_id", "status"),
    )
    
    def __repr__(self):
        return f"<ChatSession(id={self.id}, user_id={self.user_id}, status={self.status})>"

class ChatMessage(BaseModel):
    """Modelo de mensaje de chat"""
    __tablename__ = "chat_messages"
    
    # Campos específicos
    session_id = Column(UUID(as_uuid=True), ForeignKey("chat_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    role = Column(SAEnum(MessageRole), nullable=False)
    content = Column(Text, nullable=False)
    model_name = Column(String(100), nullable=True)
    tokens_input = Column(Integer, nullable=True)
    tokens_output = Column(Integer, nullable=True)
    response_time_ms = Column(Integer, nullable=True)
    
    # Relaciones
    session = relationship("ChatSession", back_populates="messages")
    feedback = relationship("Feedback", back_populates="message", uselist=False, cascade="all, delete-orphan")
    
    # Índices
    __table_args__ = (
        Index("ix_chat_messages_session_role", "session_id", "role"),
        Index("ix_chat_messages_created_at", "created_at"),
    )
    
    def __repr__(self):
        return f"<ChatMessage(id={self.id}, session_id={self.session_id}, role={self.role})>"