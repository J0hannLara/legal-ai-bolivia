# app/repositories/user_repository.py
from typing import Optional, List
from uuid import UUID
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.users import User, UserRole
from app.repositories.base import BaseRepository

class UserRepository(BaseRepository[User]):
    """Repository para operaciones con usuarios"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(User, db)
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """Obtener usuario por email"""
        query = select(User).where(User.email == email)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_by_role(self, role: UserRole, skip: int = 0, limit: int = 100) -> List[User]:
        """Obtener usuarios por rol"""
        return await self.get_all(
            skip=skip,
            limit=limit,
            filters={"role": role}
        )
    
    async def search_users(
        self,
        search_term: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[User]:
        """Buscar usuarios por nombre o email"""
        query = select(User).where(
            or_(
                User.full_name.ilike(f"%{search_term}%"),
                User.email.ilike(f"%{search_term}%")
            )
        )
        query = query.offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()
    
    async def get_active_users(self, skip: int = 0, limit: int = 100) -> List[User]:
        """Obtener usuarios activos"""
        return await self.get_all(
            skip=skip,
            limit=limit,
            filters={"is_active": True}
        )
    
    async def update_last_login(self, user_id: UUID) -> Optional[User]:
        """Actualizar último login"""
        from datetime import datetime
        return await self.update(user_id, last_login_at=datetime.now())