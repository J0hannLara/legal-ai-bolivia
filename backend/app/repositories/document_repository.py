from typing import Optional, List
from uuid import UUID
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.documents import LegalDocument, DocumentChunk, DocumentType
from app.repositories.base import BaseRepository

class LegalDocumentRepository(BaseRepository[LegalDocument]):
    """Repository para documentos legales"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(LegalDocument, db)
    
    async def get_by_type(
        self,
        document_type: DocumentType,
        skip: int = 0,
        limit: int = 100
    ) -> List[LegalDocument]:
        """Obtener documentos por tipo"""
        return await self.get_all(
            filters={"document_type": document_type, "is_active": True},
            order_by="publication_date",
            order_desc=True,
            skip=skip,
            limit=limit
        )
    
    async def search_documents(
        self,
        search_term: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[LegalDocument]:
        """Buscar documentos por título o descripción"""
        query = select(LegalDocument).where(
            or_(
                LegalDocument.title.ilike(f"%{search_term}%"),
                LegalDocument.description.ilike(f"%{search_term}%")
            ),
            LegalDocument.is_active == True
        )
        query = query.offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()
    
    async def get_active_documents(self, skip: int = 0, limit: int = 100) -> List[LegalDocument]:
        """Obtener documentos activos"""
        return await self.get_all(
            filters={"is_active": True},
            order_by="publication_date",
            order_desc=True,
            skip=skip,
            limit=limit
        )

class DocumentChunkRepository(BaseRepository[DocumentChunk]):
    """Repository para chunks de documentos"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(DocumentChunk, db)
    
    async def get_by_document(self, document_id: UUID) -> List[DocumentChunk]:
        """Obtener chunks de un documento"""
        return await self.get_all(
            filters={"document_id": document_id},
            order_by="chunk_number",
            order_desc=False
        )
    
    async def get_chunk_by_number(self, document_id: UUID, chunk_number: int) -> Optional[DocumentChunk]:
        """Obtener un chunk específico por número"""
        return await self.get_all(
            filters={"document_id": document_id, "chunk_number": chunk_number},
            limit=1
        )
    
    async def get_by_vector_id(self, vector_id: str) -> Optional[DocumentChunk]:
        """Obtener chunk por vector_id"""
        query = select(DocumentChunk).where(DocumentChunk.vector_id == vector_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()