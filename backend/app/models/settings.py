from sqlalchemy import Column, String, Text, Boolean, Index
from sqlalchemy.dialects.postgresql import UUID
from app.models.base import BaseModel
from app.core.database import Base
import uuid

class Prompt(BaseModel):
    """Modelo de prompts versionados"""
    __tablename__ = "prompts"
    
    # Campos específicos
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    version = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Índices
    __table_args__ = (
        Index("ix_prompts_name_version", "name", "version", unique=True),
        Index("ix_prompts_active", "is_active"),
    )
    
    def __repr__(self):
        return f"<Prompt(id={self.id}, name={self.name}, version={self.version})>"

class SystemSetting(BaseModel):
    """Modelo de configuración global del sistema"""
    __tablename__ = "system_settings"
    
    # Campos específicos
    key = Column(String(255), unique=True, nullable=False, index=True)
    value = Column(Text, nullable=False)
    description = Column(Text, nullable=True)
    
    def __repr__(self):
        return f"<SystemSetting(id={self.id}, key={self.key})>"