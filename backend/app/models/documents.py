# app/models/documents.py
from sqlalchemy import Column, String, Text, Date, Integer, Boolean, ForeignKey, Index, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
from app.core.database import Base
import enum
import uuid

class DocumentType(str, enum.Enum):
    """Tipos de documentos legales"""
    CONSTITUTION = "constitution"
    LAW = "law"
    DECREE = "decree"
    REGULATION = "regulation"
    CODE = "code"
    JURISPRUDENCE = "jurisprudence"

class LegalDocument(BaseModel):
    """Modelo de documento legal"""
    __tablename__ = "legal_documents"
    
    # Campos específicos
    title = Column(String(500), nullable=False, index=True)
    document_type = Column(SAEnum(DocumentType), nullable=False, index=True)
    description = Column(Text, nullable=True)
    source_url = Column(Text, nullable=True)
    file_path = Column(Text, nullable=True)
    publication_date = Column(Date, nullable=True, index=True)
    version = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relaciones
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")
    
    # Índices
    __table_args__ = (
        Index("ix_legal_documents_title_type", "title", "document_type"),
        Index("ix_legal_documents_active", "is_active"),
    )
    
    def __repr__(self):
        return f"<LegalDocument(id={self.id}, title={self.title}, type={self.document_type})>"

class DocumentChunk(BaseModel):
    """Modelo de chunk de documento para RAG"""
    __tablename__ = "document_chunks"
    
    # Campos específicos
    document_id = Column(UUID(as_uuid=True), ForeignKey("legal_documents.id", ondelete="CASCADE"), nullable=False, index=True)
    chunk_number = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    token_count = Column(Integer, nullable=True)
    embedding_model = Column(String(100), nullable=True)
    vector_id = Column(String(255), nullable=True, index=True)
    
    # Relaciones
    document = relationship("LegalDocument", back_populates="chunks")
    
    # Índices
    __table_args__ = (
        Index("ix_document_chunks_doc_chunk", "document_id", "chunk_number", unique=True),
        Index("ix_document_chunks_vector", "vector_id"),
    )
    
    def __repr__(self):
        return f"<DocumentChunk(id={self.id}, document_id={self.document_id}, chunk={self.chunk_number})>"