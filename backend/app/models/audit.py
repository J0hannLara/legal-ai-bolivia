# app/models/audit.py
from sqlalchemy import Column, String, Text, ForeignKey, Index, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
from app.core.database import Base
import uuid

class AuditLog(BaseModel):
    """Modelo de log de auditoría"""
    __tablename__ = "audit_logs"
    
    # Campos específicos
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    action = Column(String(255), nullable=False, index=True)
    entity = Column(String(255), nullable=False, index=True)
    entity_id = Column(UUID(as_uuid=True), nullable=True)
    ip_address = Column(String(100), nullable=True)
    extra_data = Column(JSON, nullable=True)  # Cambiado de 'metadata' a 'extra_data'
    
    # Relaciones
    user = relationship("User", back_populates="audit_logs")
    
    # Índices
    __table_args__ = (
        Index("ix_audit_logs_user_action", "user_id", "action"),
        Index("ix_audit_logs_entity_id", "entity", "entity_id"),
        Index("ix_audit_logs_created_at", "created_at"),
    )
    
    def __repr__(self):
        return f"<AuditLog(id={self.id}, user_id={self.user_id}, action={self.action}, entity={self.entity})>"