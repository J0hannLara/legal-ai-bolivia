# app/schemas/document.py
from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime, date
from app.models.documents import DocumentType

class DocumentChunkBase(BaseModel):
    content: str
    chunk_number: int
    token_count: Optional[int] = None
    embedding_model: Optional[str] = None
    vector_id: Optional[str] = None

class DocumentChunkCreate(DocumentChunkBase):
    document_id: UUID

class DocumentChunkResponse(DocumentChunkBase):
    id: UUID
    document_id: UUID
    created_at: datetime
    
    class Config:
        from_attributes = True

class LegalDocumentBase(BaseModel):
    title: str = Field(..., max_length=500)
    document_type: DocumentType
    description: Optional[str] = None
    source_url: Optional[str] = None
    file_path: Optional[str] = None
    publication_date: Optional[date] = None
    version: Optional[str] = Field(None, max_length=50)

class LegalDocumentCreate(LegalDocumentBase):
    pass

class LegalDocumentUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=500)
    document_type: Optional[DocumentType] = None
    description: Optional[str] = None
    source_url: Optional[str] = None
    file_path: Optional[str] = None
    publication_date: Optional[date] = None
    version: Optional[str] = Field(None, max_length=50)
    is_active: Optional[bool] = None

class LegalDocumentResponse(LegalDocumentBase):
    id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime
    chunks_count: Optional[int] = None
    
    class Config:
        from_attributes = True

class DocumentSearchResponse(BaseModel):
    document: LegalDocumentResponse
    relevance_score: Optional[float] = None
    matched_chunks: List[DocumentChunkResponse] = []
    
    class Config:
        from_attributes = True