# Sprint 1: Autenticación y Gestión de Usuarios

##  Resumen del Sprint

Este sprint implementa la base de autenticación y gestión de usuarios para Legal AI Bolivia, estableciendo los fundamentos de seguridad y gestión de identidad.

**Duración:** 1 Sprint (2 semanas)  
**Estado:**  Completado  
**Fecha:** 29 de Julio 2026

---

##  Objetivos del Sprint

1. Configurar la infraestructura base del proyecto
2. Implementar autenticación JWT
3. Crear CRUD completo de usuarios
4. Establecer el patrón Repository y Service
5. Configurar SQLAlchemy con PostgreSQL

---

##  Arquitectura Implementada

### Estructura de Capas
┌─────────────────────────────────────────────────────────────┐
│ API Layer (FastAPI) │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │
│ │ /users │ │ /chat │ │ /documents │ │
│ │ Endpoints │ │ Endpoints │ │ Endpoints │ │
│ └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ │
└─────────┼──────────────────┼──────────────────┼─────────────┘
│ │ │
┌─────────┼──────────────────┼──────────────────┼─────────────┐
│ ▼ ▼ ▼ │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │
│ │ Service │ │ Service │ │ Service │ │
│ │ Layer │ │ Layer │ │ Layer │ │
│ └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ │
│ │ │ │ │
│ ▼ ▼ ▼ │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Repository Layer │ │
│ │ ┌──────────┐ ┌──────────┐ ┌──────────┐ │ │
│ │ │ User │ │ Chat │ │ Document │ │ │
│ │ │ Repo │ │ Repo │ │ Repo │ │ │
│ │ └──────────┘ └──────────┘ └──────────┘ │ │
│ └─────────────────────────────────────────────────────┘ │
│ │ │
│ ▼ │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Database (SQLAlchemy Async) │ │
│ │ PostgreSQL + asyncpg │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘


### Patrones Implementados

#### 1. Repository Pattern
- **BaseRepository**: Operaciones CRUD genéricas
- **UserRepository**: Específico para usuarios
- **Ventaja**: Abstrae la lógica de acceso a datos

#### 2. Service Pattern
- **UserService**: Lógica de negocio de usuarios
- **Ventaja**: Separa la lógica de negocio de los endpoints

#### 3. DTO Pattern (Schemas)
- **UserCreate**: Validación de entrada
- **UserResponse**: Formateo de salida
- **Ventaja**: Control total sobre los datos expuestos

---

## Autenticación JWT

### Flujo de Autenticación
Registro
POST /api/v1/users/register
└─> Validación de datos
└─> Hash de contraseña (bcrypt)
└─> Creación en BD
└─> Retorno de usuario creado

Login
POST /api/v1/users/login
└─> Verificación de credenciales
└─> Generación de token JWT
└─> Retorno del token

Endpoints Protegidos
GET /api/v1/users/me
└─> Verificación de token
└─> Extracción de usuario
└─> Retorno de datos


### Seguridad Implementada

- **Contraseñas**: Hasheadas con bcrypt (rounds=12)
- **Tokens**: JWT con expiración configurable
- **Protección**: Endpoints protegidos con dependencias
- **Roles**: citizen, lawyer, admin

---

## Estructura del Proyecto
backend/
├── app/
│ ├── api/
│ │ └── v1/
│ │ ├── endpoints/
│ │ │ ├── users.py # Endpoints de usuarios
│ │ │ ├── chat.py # Endpoints de chat
│ │ │ └── documents.py # Endpoints de documentos
│ │ └── router.py # Registro de rutas
│ ├── core/
│ │ ├── config.py # Configuración global
│ │ ├── database.py # Conexión a BD
│ │ ├── security.py # Funciones de seguridad
│ │ └── dependencies.py # Dependencias de FastAPI
│ ├── models/ # Modelos SQLAlchemy
│ │ ├── base.py
│ │ ├── users.py
│ │ ├── chat.py
│ │ └── documents.py
│ ├── repositories/ # Repositorios
│ │ ├── base.py
│ │ ├── user_repository.py
│ │ └── chat_repository.py
│ ├── schemas/ # Pydantic Schemas
│ │ ├── user.py
│ │ └── chat.py
│ ├── services/ # Servicios
│ │ ├── user_service.py
│ │ └── chat_service.py
│ └── main.py # Punto de entrada
├── alembic/ # Migraciones
│ └── versions/
│ └── 0001_initial_schema.py
├── .env # Variables de entorno
├── requirements.txt # Dependencias
└── README.md


---

## Endpoints Disponibles

### Autenticación y Usuarios

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| POST | `/api/v1/users/register` | Registrar usuario | ❌ Público |
| POST | `/api/v1/users/login` | Iniciar sesión | ❌ Público |
| GET | `/api/v1/users/me` | Obtener usuario actual | ✅ JWT |
| PUT | `/api/v1/users/me` | Actualizar usuario actual | ✅ JWT |
| DELETE | `/api/v1/users/me` | Desactivar cuenta | ✅ JWT |
| GET | `/api/v1/users/` | Listar usuarios | ✅ Admin |
| GET | `/api/v1/users/{id}` | Obtener usuario por ID | ✅ Admin |
| PUT | `/api/v1/users/{id}` | Actualizar usuario | ✅ Admin |
| DELETE | `/api/v1/users/{id}` | Desactivar usuario | ✅ Admin |

### Chat (Base)
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| POST | `/api/v1/chat/sessions` | Crear sesión | ✅ JWT |
| GET | `/api/v1/chat/sessions/user/{id}` | Obtener sesiones | ✅ JWT |
| POST | `/api/v1/chat/messages` | Enviar mensaje | ✅ JWT |

### Documentos (Base)
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| POST | `/api/v1/documents/` | Crear documento | ✅ Admin |
| GET | `/api/v1/documents/` | Listar documentos | ✅ JWT |
| GET | `/api/v1/documents/{id}` | Obtener documento | ✅ JWT |

---

## Ejemplos de Uso

### 1. Registrar Usuario
```bash
curl -X POST `http://localhost:8000/api/v1/users/register` \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "Password123",
``` 
`al menos 8 carácteres, una mayúscula y un número en la contraseña` 
```bash
    "full_name": "Usuario Ejemplo",
    "phone": "+591 71234567",
    "role": "citizen"
  }'
```
# Respuesta Esperada:
``` bash
json
{
  "email": "usuario@example.com",
  "full_name": "Usuario Ejemplo",
  "phone": "+591 71234567",
  "role": "citizen",
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "is_active": true,
  "created_at": "2026-07-29T15:45:29.853Z",
  "updated_at": "2026-07-29T15:45:29.853Z"
}
```
# 2. Iniciar Sesión
```bash
curl -X POST http://localhost:8000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "Password123"
  }'
Respuesta Esperada:

json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer"
}
```
# 3. Obtener Usuario Actual
```bash
curl -X GET http://localhost:8000/api/v1/users/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```
# Variables de Entorno
env
```bash 
# .env
# Database
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=legal_ai_bolivia

# Security
SECRET_KEY=tu-secret-key-aqui
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Application
APP_NAME=Legal AI Bolivia
APP_VERSION=1.0.0
DEBUG=True
```


# Dependencias Principales
Dependencia	Versión	Propósito
FastAPI	0.104.1	Framework web
SQLAlchemy	2.0.23	ORM
asyncpg	0.29.0	Driver PostgreSQL async
bcrypt	3.2.0	Hashing de contraseñas
passlib	1.7.4	Gestión de contraseñas
python-jose	3.3.0	JWT
Alembic	1.12.1	Migraciones


---

# Pruebas Realizadas 
☑ Registro de usuario
☑ Login con credenciales correctas
☑ Login con credenciales incorrectas (rechazado)
☑ Obtener usuario autenticado con token
☑ Obtener usuario autenticado sin token (rechazado)
☑ Actualizar usuario propio
☑ Desactivar cuenta propia
☑ Listar usuarios (admin)
☑ Documentación Swagger funcionando


#   Cómo Ejecutar

# 1. Clonar el repositorio
git clone <repo-url>
cd backend

# 2. Crear y activar entorno virtual
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\activate   # Windows

# 3. Instalar dependencias
pip install -r requirements.txt

# 4. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# 5. Crear base de datos
psql -U postgres -c "CREATE DATABASE legal_ai;"

# 6. Ejecutar migraciones
alembic upgrade head

# 7. Iniciar servidor
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Documentación Adicional

Swagger UI: `http://localhost:8000/api/docs`

ReDoc: `http://localhost:8000/api/redoc`

Health Check: `http://localhost:8000/health`