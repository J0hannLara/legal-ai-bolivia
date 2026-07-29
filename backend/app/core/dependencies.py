# app/core/dependencies.py
from typing import Optional, Dict, Any
from uuid import UUID
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from jose import JWTError, jwt
from app.core.database import get_db
from app.core.config import settings
from app.repositories.user_repository import UserRepository
from app.services.user_service import UserService
from app.models.users import User, UserRole
from app.schemas.user import TokenData

# Configurar OAuth2
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/v1/users/login",
    auto_error=True
)

def verify_token(token: str) -> Optional[Dict[str, Any]]:
    """
    Verificar y decodificar un token JWT
    
    Args:
        token: Token JWT a verificar
        
    Returns:
        Dict con los datos del token si es válido, None en caso contrario
    """
    try:
        payload = jwt.decode(
            token, 
            settings.SECRET_KEY, 
            algorithms=[settings.ALGORITHM]
        )
        return payload
    except JWTError:
        return None

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Obtener el usuario actual a partir del token JWT
    
    Args:
        token: Token JWT
        db: Sesión de base de datos
        
    Returns:
        User: Usuario autenticado
        
    Raises:
        HTTPException: Si el token es inválido o el usuario no existe
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales inválidas",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Verificar el token
    payload = verify_token(token)
    if not payload:
        raise credentials_exception
    
    # Obtener datos del token
    user_id = payload.get("user_id")
    email = payload.get("email")
    role = payload.get("role")
    
    if not user_id or not email or not role:
        raise credentials_exception
    
    # Buscar el usuario en la base de datos
    try:
        user_repo = UserRepository(db)
        user_service = UserService(user_repo)
        user = await user_service.get_user(UUID(user_id))
    except HTTPException:
        raise credentials_exception
    
    if not user:
        raise credentials_exception
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario desactivado"
        )
    
    return user

async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """
    Obtener el usuario actual activo
    
    Args:
        current_user: Usuario actual
        
    Returns:
        User: Usuario activo
        
    Raises:
        HTTPException: Si el usuario no está activo
    """
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario desactivado"
        )
    return current_user

async def get_current_admin_user(
    current_user: User = Depends(get_current_active_user),
) -> User:
    """
    Obtener el usuario actual y verificar que sea administrador
    
    Args:
        current_user: Usuario actual
        
    Returns:
        User: Usuario administrador
        
    Raises:
        HTTPException: Si el usuario no tiene rol de administrador
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requieren permisos de administrador"
        )
    return current_user

async def get_current_lawyer_user(
    current_user: User = Depends(get_current_active_user),
) -> User:
    """
    Obtener el usuario actual y verificar que sea abogado o administrador
    
    Args:
        current_user: Usuario actual
        
    Returns:
        User: Usuario abogado o administrador
        
    Raises:
        HTTPException: Si el usuario no tiene rol de abogado o administrador
    """
    if current_user.role not in [UserRole.LAWYER, UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requieren permisos de abogado o administrador"
        )
    return current_user

async def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> Optional[User]:
    """
    Obtener el usuario actual si existe, sin lanzar error de autenticación
    
    Args:
        token: Token JWT (opcional)
        db: Sesión de base de datos
        
    Returns:
        User: Usuario autenticado, None en caso contrario
    """
    if not token:
        return None
    
    try:
        return await get_current_user(token, db)
    except HTTPException:
        return None

# ============================================
# FUNCIONES DE UTILIDAD PARA PERMISOS
# ============================================

def require_roles(*allowed_roles: UserRole):
    """
    Decorador para verificar que el usuario tenga uno de los roles permitidos
    
    Args:
        *allowed_roles: Lista de roles permitidos
        
    Returns:
        Callable: Decorador de dependencia
    """
    async def role_checker(
        current_user: User = Depends(get_current_active_user)
    ) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Se requieren los siguientes roles: {', '.join([r.value for r in allowed_roles])}"
            )
        return current_user
    return role_checker

# ============================================
# FUNCIONES DE UTILIDAD PARA EL TOKEN
# ============================================

def create_access_token(data: Dict[str, Any]) -> str:
    """
    Crear un token JWT
    
    Args:
        data: Datos a incluir en el token
        
    Returns:
        str: Token JWT
    """
    from datetime import datetime, timedelta
    
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )
    return encoded_jwt

def get_token_data(token: str) -> Optional[TokenData]:
    """
    Obtener los datos de un token JWT
    
    Args:
        token: Token JWT
        
    Returns:
        TokenData: Datos del token, None en caso de error
    """
    payload = verify_token(token)
    if not payload:
        return None
    
    user_id = payload.get("user_id")
    email = payload.get("email")
    role = payload.get("role")
    
    if not user_id or not email or not role:
        return None
    
    return TokenData(
        user_id=user_id,
        email=email,
        role=role
    )