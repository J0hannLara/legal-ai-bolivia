# app/models/users.py
from sqlalchemy import Column, String, Boolean, DateTime, Enum as SAEnum, Text, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
from app.core.database import Base
import enum
import uuid

class UserRole(str, enum.Enum):
    """Roles de usuario"""
    CITIZEN = "citizen"
    LAWYER = "lawyer"
    ADMIN = "admin"

class User(BaseModel):
    """Modelo de usuario"""
    __tablename__ = "users"
    
    # Campos específicos
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(Text, nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    role = Column(SAEnum(UserRole, name="userrole"), nullable=False, default=UserRole.CITIZEN)
    is_active = Column(Boolean, default=True, nullable=False)
    last_login_at = Column(DateTime, nullable=True)
    
    # Relaciones
    chat_sessions = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="user", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="user", cascade="all, delete-orphan")
    
    # Índices adicionales
    __table_args__ = (
        Index("ix_users_email_active", "email", "is_active"),
    )
    
    def __repr__(self):
        return f"<User(id={self.id}, email={self.email}, role={self.role})>"