#!/bin/bash
# scripts/docker-start.sh
# Script para iniciar el entorno con Docker

echo "🐳 Legal AI Bolivia - Iniciando entorno Docker"

# Verificar que Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado. Instálalo primero."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose no está instalado."
    exit 1
fi

# Detener contenedores existentes
echo "1. Deteniendo contenedores existentes..."
docker-compose down

# Construir imágenes
echo "2. Construyendo imágenes Docker..."
docker-compose build --no-cache

# Iniciar servicios
echo "3. Iniciando servicios..."
docker-compose up -d

# Esperar a que la base de datos esté lista
echo "4. Esperando a que PostgreSQL esté listo..."
sleep 10

# Ejecutar migraciones
echo "5. Ejecutando migraciones..."
docker-compose exec app alembic upgrade head

echo "✅ Entorno Docker iniciado correctamente!"
echo ""
echo "📍 Servicios disponibles:"
echo "   FastAPI: http://localhost:8000"
echo "   Swagger: http://localhost:8000/api/docs"
echo "   pgAdmin: http://localhost:5050"
echo "   PostgreSQL: localhost:5432"
echo ""
echo "📋 Credenciales:"
echo "   Admin: admin@legalai.com / Admin123456"
echo "   pgAdmin: admin@legalai.com / admin123"
echo "   PostgreSQL: postgres / postgres"
echo ""
echo "📊 Comandos útiles:"
echo "   docker-compose logs -f app    # Ver logs de la aplicación"
echo "   docker-compose ps             # Ver estado de contenedores"
echo "   docker-compose down           # Detener servicios"