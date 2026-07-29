#!/bin/bash
# docker/app/entrypoint.sh
set -e

echo "🚀 Legal AI Bolivia - Iniciando..."

# Esperar a PostgreSQL
echo "⏳ Esperando PostgreSQL..."
while ! nc -z $DB_HOST $DB_PORT; do
  sleep 2
done
echo "✅ PostgreSQL listo!"

# Ejecutar migraciones
echo " Ejecutando migraciones..."
alembic upgrade head

# Crear admin si no existe
echo " Verificando usuario admin..."
python -c "
import asyncio
import sys
sys.path.insert(0, '/app')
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
            if 'email ya está registrado' in str(e) or 'already registered' in str(e):
                print('ℹ️ Admin ya existe')
            else:
                print(f'⚠️ Error: {e}')

asyncio.run(create_admin())
"

echo "🚀 Iniciando aplicación..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000