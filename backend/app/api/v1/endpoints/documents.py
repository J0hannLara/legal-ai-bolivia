# app/api/v1/endpoints/documents.py
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_admin_user
from app.repositories.document_repository import LegalDocumentRepository, DocumentChunkRepository
from app.repositories.user_repository import UserRepository
from app.services.document_service import DocumentService
from app.schemas.document import (
    LegalDocumentCreate, LegalDocumentUpdate, LegalDocumentResponse,
    DocumentChunkResponse, DocumentSearchResponse
)
from app.models.users import User
from app.models.documents import DocumentType

router = APIRouter()

@router.post("/", response_model=LegalDocumentResponse, status_code=status.HTTP_201_CREATED)
async def create_document(
    document_data: LegalDocumentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Crear un nuevo documento legal (solo admin)"""
    doc_repo = LegalDocumentRepository(db)
    chunk_repo = DocumentChunkRepository(db)
    user_repo = UserRepository(db)
    doc_service = DocumentService(doc_repo, chunk_repo, user_repo)
    
    document = await doc_service.create_document(document_data)
    return document

@router.get("/", response_model=List[LegalDocumentResponse])
async def get_documents(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    document_type: Optional[DocumentType] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Obtener lista de documentos"""
    doc_repo = LegalDocumentRepository(db)
    chunk_repo = DocumentChunkRepository(db)
    user_repo = UserRepository(db)
    doc_service = DocumentService(doc_repo, chunk_repo, user_repo)
    
    if search:
        documents = await doc_service.search_documents(search, skip, limit)
    elif document_type:
        documents = await doc_service.get_documents_by_type(document_type, skip, limit)
    else:
        documents = await doc_service.get_active_documents(skip, limit)
    
    return documents

@router.get("/{document_id}", response_model=LegalDocumentResponse)
async def get_document(
    document_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Obtener un documento por ID"""
    doc_repo = LegalDocumentRepository(db)
    chunk_repo = DocumentChunkRepository(db)
    user_repo = UserRepository(db)
    doc_service = DocumentService(doc_repo, chunk_repo, user_repo)
    
    document = await doc_service.get_document(document_id)
    return document

@router.put("/{document_id}", response_model=LegalDocumentResponse)
async def update_document(
    document_id: UUID,
    document_data: LegalDocumentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Actualizar un documento (solo admin)"""
    doc_repo = LegalDocumentRepository(db)
    chunk_repo = DocumentChunkRepository(db)
    user_repo = UserRepository(db)
    doc_service = DocumentService(doc_repo, chunk_repo, user_repo)
    
    document = await doc_service.update_document(document_id, document_data)
    return document

@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Eliminar (desactivar) un documento (solo admin)"""
    doc_repo = LegalDocumentRepository(db)
    chunk_repo = DocumentChunkRepository(db)
    user_repo = UserRepository(db)
    doc_service = DocumentService(doc_repo, chunk_repo, user_repo)
    
    await doc_service.delete_document(document_id)

@router.get("/{document_id}/chunks", response_model=List[DocumentChunkResponse])
async def get_document_chunks(
    document_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Obtener chunks de un documento"""
    doc_repo = LegalDocumentRepository(db)
    chunk_repo = DocumentChunkRepository(db)
    user_repo = UserRepository(db)
    doc_service = DocumentService(doc_repo, chunk_repo, user_repo)
    
    chunks = await doc_service.get_document_chunks(document_id)
    return chunks

@router.get("/search", response_model=List[DocumentSearchResponse])
async def search_documents(
    q: str = Query(..., min_length=1, description="Término de búsqueda"),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    """Buscar documentos por texto"""
    doc_repo = LegalDocumentRepository(db)
    chunk_repo = DocumentChunkRepository(db)
    user_repo = UserRepository(db)
    doc_service = DocumentService(doc_repo, chunk_repo, user_repo)
    
    results = await doc_service.search_documents(q, skip, limit)
    return results