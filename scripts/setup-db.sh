#!/bin/bash
# Script para configurar la base de datos local

echo "🔧 Configurando base de datos para Legal AI Bolivia"

# Crear base de datos si no existe
echo "1. Creando base de datos..."
PGPASSWORD=postgres createdb -U postgres -h localhost -p 5432 legal_ai 2>/dev/null || echo "ℹ️ La base de datos ya existe"

# Ejecutar migraciones
echo "2. Ejecutando migraciones..."
cd backend
alembic upgrade head

# Crear usuario admin
echo "3. Creando usuario admin..."
python -c "
import asyncio
from app.core.database import AsyncSessionLocal
from app.repositories.user_repository import UserRepository
from app.services.user_service import UserService
from app.schemas.user import UserCreate

async def create_admin():
    async with AsyncSessionLocal() as db:
        repo = UserRepository(db)
        service = UserService(repo)
        try:
            user = await service.create_user(
                UserCreate(
                    email='admin@legalai.com',
                    password='Admin123456',
                    full_name='Administrador',
                    phone='+591 70000000',
                    role='admin'
                )
            )
            print(f'✅ Admin creado: {user.email}')
        except Exception as e:
            if 'email ya está registrado' in str(e):
                print('ℹ️ El admin ya existe')
            else:
                print(f'❌ Error: {e}')

asyncio.run(create_admin())
"

echo "✅ Base de datos configurada correctamente!"
echo ""
echo "📋 Credenciales del sistema:"
echo "   Admin: admin@legalai.com / Admin123456"
echo "   API: http://localhost:8000"
echo "   Docs: http://localhost:8000/api/docs"