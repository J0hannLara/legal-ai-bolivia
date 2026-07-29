# app/services/user_service.py
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from fastapi import HTTPException, status
import bcrypt
from sqlalchemy.exc import IntegrityError
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.models.users import User, UserRole

class UserService:
    """Servicio para operaciones de usuarios"""
    
    def __init__(self, user_repository: UserRepository):
        self.repository = user_repository
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hashear una contraseña usando bcrypt"""
        try:
            # Asegurar que la contraseña no exceda 72 bytes
            if len(password.encode('utf-8')) > 72:
                password = password[:72]
            
            # Generar salt y hash
            salt = bcrypt.gensalt(rounds=12)
            hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
            return hashed.decode('utf-8')
        except Exception as e:
            print(f"Error hashing password: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error al procesar la contraseña"
            )
    
    @staticmethod
    def verify_password(password: str, hashed: str) -> bool:
        """Verificar una contraseña contra su hash"""
        try:
            # Asegurar que la contraseña no exceda 72 bytes
            if len(password.encode('utf-8')) > 72:
                password = password[:72]
            
            return bcrypt.checkpw(
                password.encode('utf-8'),
                hashed.encode('utf-8')
            )
        except Exception as e:
            print(f"Error verifying password: {e}")
            return False
    
    async def create_user(self, user_data: UserCreate) -> User:
        """Crear un nuevo usuario"""
        try:
            # Verificar si el email ya existe
            existing_user = await self.repository.get_by_email(user_data.email)
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El email ya está registrado"
                )
            
            # Validar longitud de la contraseña
            if len(user_data.password) < 8:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="La contraseña debe tener al menos 8 caracteres"
                )
            
            # Hash de la contraseña
            hashed_password = self.hash_password(user_data.password)
            
            # Crear usuario (convertir a dict y excluir password)
            user_dict = user_data.model_dump(exclude={"password"})
            user_dict["password_hash"] = hashed_password
            
            # Crear el usuario en la base de datos
            user = await self.repository.create(**user_dict)
            
            # Refrescar para obtener los valores por defecto
            await self.repository.db.refresh(user)
            
            return user
            
        except IntegrityError as e:
            await self.repository.db.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error al crear el usuario. Verifica los datos ingresados."
            )
        except HTTPException:
            raise
        except Exception as e:
            print(f"Error creating user: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al crear el usuario"
            )
    
    async def get_user(self, user_id: UUID) -> User:
        """Obtener un usuario por ID"""
        user = await self.repository.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado"
            )
        return user
    
    async def get_user_by_email(self, email: str) -> Optional[User]:
        """Obtener usuario por email"""
        return await self.repository.get_by_email(email)
    
    async def update_user(self, user_id: UUID, user_data: UserUpdate) -> User:
        """Actualizar usuario"""
        # Verificar que el usuario existe
        await self.get_user(user_id)
        
        # Preparar datos de actualización
        update_data = user_data.model_dump(exclude_unset=True)
        
        # Si hay password, hashearlo
        if "password" in update_data and update_data["password"]:
            update_data["password_hash"] = self.hash_password(update_data["password"])
            del update_data["password"]
        
        updated_user = await self.repository.update(user_id, **update_data)
        
        if not updated_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado"
            )
        
        return updated_user
    
    async def delete_user(self, user_id: UUID) -> bool:
        """Eliminar usuario (desactivar)"""
        user = await self.get_user(user_id)
        return await self.repository.update(user_id, is_active=False) is not None
    
    async def authenticate_user(self, email: str, password: str) -> Optional[User]:
        """Autenticar usuario"""
        try:
            user = await self.repository.get_by_email(email)
            if not user:
                return None
            
            # Verificar la contraseña usando bcrypt directamente
            is_valid = self.verify_password(password, user.password_hash)
            if not is_valid:
                return None
            
            # Actualizar último login
            await self.repository.update_last_login(user.id)
            
            return user
        except Exception as e:
            print(f"Error authenticating user: {str(e)}")
            return None
    
    async def get_users_by_role(self, role: UserRole) -> List[User]:
        """Obtener usuarios por rol"""
        return await self.repository.get_by_role(role)
    
    async def search_users(self, search_term: str) -> List[User]:
        """Buscar usuarios"""
        return await self.repository.search_users(search_term)