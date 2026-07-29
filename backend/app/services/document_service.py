# app/services/document_service.py
from typing import Optional, List, Dict, Any
from uuid import UUID
from fastapi import HTTPException, status
from app.repositories.document_repository import LegalDocumentRepository, DocumentChunkRepository
from app.repositories.user_repository import UserRepository
from app.schemas.document import LegalDocumentCreate, LegalDocumentUpdate, DocumentChunkCreate
from app.models.documents import LegalDocument, DocumentChunk, DocumentType

class DocumentService:
    """Servicio para operaciones con documentos"""
    
    def __init__(
        self,
        doc_repo: LegalDocumentRepository,
        chunk_repo: DocumentChunkRepository,
        user_repo: UserRepository
    ):
        self.doc_repo = doc_repo
        self.chunk_repo = chunk_repo
        self.user_repo = user_repo
    
    async def create_document(self, doc_data: LegalDocumentCreate) -> LegalDocument:
        """Crear un nuevo documento"""
        # Verificar si ya existe un documento con el mismo título
        # (Implementar lógica de verificación si es necesario)
        
        return await self.doc_repo.create(**doc_data.model_dump())
    
    async def get_document(self, document_id: UUID) -> LegalDocument:
        """Obtener un documento por ID"""
        document = await self.doc_repo.get_by_id(document_id)
        if not document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Documento no encontrado"
            )
        return document
    
    async def get_documents_by_type(
        self,
        doc_type: DocumentType,
        skip: int = 0,
        limit: int = 100
    ) -> List[LegalDocument]:
        """Obtener documentos por tipo"""
        return await self.doc_repo.get_by_type(doc_type, skip, limit)
    
    async def get_active_documents(self, skip: int = 0, limit: int = 100) -> List[LegalDocument]:
        """Obtener documentos activos"""
        return await self.doc_repo.get_active_documents(skip, limit)
    
    async def update_document(
        self,
        document_id: UUID,
        doc_data: LegalDocumentUpdate
    ) -> LegalDocument:
        """Actualizar un documento"""
        document = await self.get_document(document_id)
        
        # Preparar datos de actualización
        update_data = doc_data.model_dump(exclude_unset=True)
        
        updated_document = await self.doc_repo.update(document_id, **update_data)
        if not updated_document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Documento no encontrado"
            )
        
        return updated_document
    
    async def delete_document(self, document_id: UUID) -> bool:
        """Eliminar (desactivar) un documento"""
        document = await self.get_document(document_id)
        return await self.doc_repo.update(document_id, is_active=False) is not None
    
    async def add_chunk(self, chunk_data: DocumentChunkCreate) -> DocumentChunk:
        """Agregar un chunk a un documento"""
        # Verificar que el documento existe
        await self.get_document(chunk_data.document_id)
        
        return await self.chunk_repo.create(**chunk_data.model_dump())
    
    async def get_document_chunks(self, document_id: UUID) -> List[DocumentChunk]:
        """Obtener todos los chunks de un documento"""
        await self.get_document(document_id)
        return await self.chunk_repo.get_by_document(document_id)
    
    async def search_documents(
        self,
        search_term: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[LegalDocument]:
        """Buscar documentos por texto"""
        if not search_term or len(search_term.strip()) < 2:
            return []
        
        return await self.doc_repo.search_documents(search_term, skip, limit)
    
    async def process_document_for_rag(
        self,
        document_id: UUID,
        chunk_size: int = 512,
        overlap: int = 50
    ) -> Dict[str, Any]:
        """Procesar un documento para RAG"""
        document = await self.get_document(document_id)
        
        # TODO: Implementar procesamiento de documentos para RAG
        # - Dividir en chunks
        # - Generar embeddings
        # - Guardar en vector database
        
        return {
            "document_id": str(document_id),
            "status": "processed",
            "chunks_created": 0,
            "message": "Procesamiento RAG no implementado aún"
        }
    
    async def query_documents(
        self,
        query: str,
        top_k: int = 5,
        threshold: float = 0.7
    ) -> List[Dict[str, Any]]:
        """Consultar documentos usando RAG"""
        # TODO: Implementar consulta RAG
        # - Generar embedding de la consulta
        # - Buscar en vector database
        # - Recuperar chunks relevantes
        
        return [
            {
                "chunk_id": "example",
                "document_id": "example",
                "content": "Resultado de ejemplo",
                "relevance_score": 0.9
            }
        ]