# app/api/v1/endpoints/users.py
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    get_current_admin_user,
    get_current_active_user,
    create_access_token
)
from app.repositories.user_repository import UserRepository
from app.services.user_service import UserService
from app.schemas.user import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserLogin,
    Token,
    UserRole
)
from app.models.users import User

router = APIRouter()

# ============================================
# ENDPOINTS PÚBLICOS
# ============================================

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Registrar un nuevo usuario en el sistema.
    
    - **email**: Correo electrónico único
    - **password**: Contraseña (mínimo 8 caracteres)
    - **full_name**: Nombre completo del usuario
    - **phone**: Teléfono (opcional)
    - **role**: Rol del usuario (citizen, lawyer, admin)
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    user = await user_service.create_user(user_data)
    return user

@router.post("/login", response_model=Token)
async def login_user(
    login_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """
    Iniciar sesión en el sistema.
    
    - **email**: Correo electrónico registrado
    - **password**: Contraseña del usuario
    
    Retorna un token JWT para autenticación.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    user = await user_service.authenticate_user(login_data.email, login_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas. Verifica tu email y contraseña.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Crear token con los datos del usuario
    token_data = {
        "user_id": str(user.id),
        "email": user.email,
        "role": user.role.value
    }
    access_token = create_access_token(token_data)
    
    return Token(access_token=access_token, token_type="bearer")

# ============================================
# ENDPOINTS PROTEGIDOS (Usuario Autenticado)
# ============================================

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """
    Obtener información del usuario autenticado actualmente.
    
    Requiere token de autenticación.
    """
    return current_user

@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Actualizar la información del usuario autenticado.
    
    Requiere token de autenticación.
    Solo permite actualizar los campos proporcionados.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    updated_user = await user_service.update_user(current_user.id, user_data)
    return updated_user

@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_current_user(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Desactivar la cuenta del usuario autenticado.
    
    Requiere token de autenticación.
    La cuenta se desactiva pero no se elimina físicamente.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    await user_service.delete_user(current_user.id)
    return None

@router.post("/me/change-password", status_code=status.HTTP_200_OK)
async def change_password(
    current_password: str,
    new_password: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Cambiar la contraseña del usuario autenticado.
    
    Requiere token de autenticación.
    - **current_password**: Contraseña actual
    - **new_password**: Nueva contraseña (mínimo 8 caracteres)
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    # Verificar contraseña actual
    user = await user_service.authenticate_user(current_user.email, current_password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Contraseña actual incorrecta"
        )
    
    # Actualizar contraseña
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    hashed_password = pwd_context.hash(new_password)
    
    await user_service.update_user(current_user.id, {"password_hash": hashed_password})
    
    return {"message": "Contraseña actualizada exitosamente"}

# ============================================
# ENDPOINTS DE ADMINISTRACIÓN (Solo Admin)
# ============================================

@router.get("/", response_model=List[UserResponse])
async def get_users(
    skip: int = Query(0, ge=0, description="Número de registros a saltar"),
    limit: int = Query(100, ge=1, le=1000, description="Número de registros a obtener"),
    role: Optional[UserRole] = Query(None, description="Filtrar por rol"),
    search: Optional[str] = Query(None, description="Buscar por nombre o email"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Obtener lista de usuarios con filtros y paginación.
    
    **Requerido**: Rol de administrador.
    
    - **role**: Filtrar por rol específico
    - **search**: Buscar por nombre o email
    - **skip**: Número de registros a saltar
    - **limit**: Número de registros a obtener
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    if search:
        users = await user_service.search_users(search)
    elif role:
        users = await user_service.get_users_by_role(role)
    else:
        users = await user_repo.get_all(skip=skip, limit=limit)
    
    return users

@router.get("/{user_id}", response_model=UserResponse)
async def get_user_by_id(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Obtener un usuario específico por ID.
    
    **Requerido**: Rol de administrador.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    user = await user_service.get_user(user_id)
    return user

@router.put("/{user_id}", response_model=UserResponse)
async def update_user_by_admin(
    user_id: UUID,
    user_data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Actualizar cualquier usuario por ID (Solo Administrador).
    
    **Requerido**: Rol de administrador.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    # Verificar que el usuario existe
    await user_service.get_user(user_id)
    
    # Actualizar
    updated_user = await user_service.update_user(user_id, user_data)
    return updated_user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user_by_admin(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Desactivar cualquier usuario por ID (Solo Administrador).
    
    **Requerido**: Rol de administrador.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    # Verificar que el usuario existe
    await user_service.get_user(user_id)
    
    # Desactivar
    await user_service.delete_user(user_id)
    return None

@router.post("/{user_id}/activate", response_model=UserResponse)
async def activate_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Activar un usuario desactivado (Solo Administrador).
    
    **Requerido**: Rol de administrador.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    # Verificar que el usuario existe
    await user_service.get_user(user_id)
    
    # Activar
    activated_user = await user_repo.update(user_id, is_active=True)
    if not activated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    return activated_user

# ============================================
# ENDPOINTS PARA ABOGADOS
# ============================================

@router.get("/lawyers", response_model=List[UserResponse])
async def get_lawyers(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Obtener lista de abogados registrados.
    
    Requiere usuario autenticado.
    """
    user_repo = UserRepository(db)
    user_service = UserService(user_repo)
    
    lawyers = await user_service.get_users_by_role(UserRole.LAWYER)
    
    # Aplicar paginación manual
    return lawyers[skip:skip + limit]

# ============================================
# FUNCIONES AUXILIARES (para usar en otros módulos)
# ============================================

async def get_user_service(db: AsyncSession) -> UserService:
    """Obtener instancia del servicio de usuarios"""
    user_repo = UserRepository(db)
    return UserService(user_repo)

async def get_current_user_optional(
    token: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
) -> Optional[User]:
    """
    Obtener usuario actual si está autenticado, sin lanzar error.
    
    Útil para endpoints que permiten acceso público y autenticado.
    """
    from app.core.dependencies import get_current_user_optional as get_user_optional
    return await get_user_optional(token, db)