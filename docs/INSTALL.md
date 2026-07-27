# Instalación

Bienvenido a **Legal AI Bolivia**.

Este documento describe el proceso de instalación y configuración del entorno de desarrollo para contribuir al proyecto.

---

# Tabla de Contenidos

- [Requisitos](#-requisitos)
- [Clonar el repositorio](#-clonar-el-repositorio)
- [Instalación automática](#-instalación-automática)
- [Instalación manual](#-instalación-manual)
- [Configuración de variables de entorno](#-configuración-de-variables-de-entorno)
- [Ejecutar el proyecto](#-ejecutar-el-proyecto)
- [Docker](#-docker)
- [Actualización del proyecto](#-actualización-del-proyecto)
- [Solución de problemas](#-solución-de-problemas)
- [Puertos utilizados](#-puertos-utilizados)
- [Estructura del proyecto](#-estructura-del-proyecto)

---

# Requisitos

Antes de comenzar asegúrese de tener instalado lo siguiente.

| Software | Versión recomendada |
|-----------|--------------------|
| Git | Última estable |
| Python | 3.12 o superior |
| Node.js | 22 LTS o superior |
| npm | Incluido con Node.js |
| Docker Desktop | Última estable |
| Docker Compose | Incluido en Docker Desktop |
| Ollama | Última estable |
| PowerShell | 7+ (Windows) |
| Bash | Linux/macOS |

---

# Clonar el repositorio

```bash
git clone https://github.com/USUARIO/legal-ai-bolivia.git

cd legal-ai-bolivia
```

> Reemplace `USUARIO` por el propietario del repositorio.

---

# Instalación automática

Legal AI Bolivia incluye scripts de instalación para preparar el entorno automáticamente.

## Windows

Ejecute:

```powershell
.\setup.ps1
```

---

## Linux / macOS

Otorgue permisos de ejecución:

```bash
chmod +x setup.sh
```

Luego ejecute:

```bash
./setup.sh
```

---

Durante la instalación automática el script realizará:

- Verificación de requisitos
- Creación del entorno virtual de Python
- Instalación de dependencias del Backend
- Creación del proyecto Frontend
- Instalación de dependencias de React
- Configuración inicial del proyecto
- Creación del archivo `.env`
- Verificación de Docker
- Descarga opcional del modelo de IA
- Configuración inicial del repositorio

---

# Instalación manual

Si prefiere realizar la instalación manual, siga los pasos descritos a continuación.

---

## Backend

Ingresar al directorio:

```bash
cd backend
```

Crear entorno virtual:

```bash
python -m venv .venv
```

Activar entorno virtual.

### Windows

```powershell
.venv\Scripts\Activate.ps1
```

### Linux/macOS

```bash
source .venv/bin/activate
```

Actualizar pip:

```bash
python -m pip install --upgrade pip
```

Instalar dependencias:

```bash
pip install -r requirements.txt
```

---

## Frontend

Ingresar al directorio.

```bash
cd frontend
```

Instalar dependencias.

```bash
npm install
```

---

# Configuración de variables de entorno

Copiar el archivo de ejemplo.

```bash
cp .env.example .env
```

En Windows:

```powershell
Copy-Item .env.example .env
```

Modificar las variables necesarias.

Ejemplo:

```env
APP_ENV=development

POSTGRES_HOST=localhost

POSTGRES_DB=legal_ai

POSTGRES_USER=postgres

POSTGRES_PASSWORD=password

JWT_SECRET=CHANGE_ME

OLLAMA_MODEL=qwen3

QDRANT_URL=http://localhost:6333
```

Nunca publique el archivo `.env` en GitHub.

---

# Ejecutar el proyecto

## Backend

```bash
cd backend

uvicorn main:app --reload
```

Servidor:

```
http://localhost:8000
```

Swagger:

```
http://localhost:8000/docs
```

ReDoc:

```
http://localhost:8000/redoc
```

---

## Frontend

```bash
cd frontend

npm run dev
```

Aplicación:

```
http://localhost:5173
```

---

# Docker

También es posible levantar todos los servicios mediante Docker Compose.

```bash
docker compose up -d
```

Para detener los servicios.

```bash
docker compose down
```

Reconstruir imágenes.

```bash
docker compose up --build
```

---

# Ollama

Verificar instalación.

```bash
ollama list
```

Descargar modelo recomendado.

```bash
ollama pull qwen3
```

Modelo de embeddings recomendado.

```bash
ollama pull nomic-embed-text
```

---

# 📂 Actualización del proyecto

Actualizar el repositorio.

```bash
git pull origin main
```

Actualizar dependencias Backend.

```bash
pip install -r requirements.txt
```

Actualizar Frontend.

```bash
npm install
```

---

# 🩺 Solución de problemas

## Python no encontrado

Verifique:

```bash
python --version
```

---

## Node.js no encontrado

Verifique:

```bash
node -v
```

---

## npm no encontrado

Verifique:

```bash
npm -v
```

---

## Docker no inicia

Compruebe que Docker Desktop esté abierto.

Verifique:

```bash
docker --version
```

---

## Ollama no responde

Verifique:

```bash
ollama serve
```

---

## Puerto ocupado

Compruebe qué proceso utiliza el puerto.

Windows:

```powershell
netstat -ano
```

Linux:

```bash
lsof -i :8000
```

---

# Puertos utilizados

| Servicio | Puerto |
|-----------|--------|
| Frontend | 5173 |
| Backend | 8000 |
| PostgreSQL | 5432 |
| Qdrant | 6333 |
| Ollama | 11434 |

---

# Estructura del proyecto

```text
legal-ai-bolivia/

├── backend/
│
├── frontend/
│
├── docs/
│
├── docker/
│
├── setup.ps1
│
├── setup.sh
│
├── README.md
│
└── docker-compose.yml
```

---

# Flujo recomendado de trabajo

```text
Clonar repositorio

        │

        ▼

Ejecutar setup.ps1 / setup.sh

        │

        ▼

Configurar .env

        │

        ▼

Levantar Backend

        │

        ▼

Levantar Frontend

        │

        ▼

Comenzar desarrollo
```

---

# Contribuir

Antes de comenzar a desarrollar se recomienda:

- Crear una rama nueva desde `develop`.
- Mantener actualizado el repositorio.
- Ejecutar las pruebas antes de realizar un Pull Request.
- Seguir las convenciones definidas en `CONTRIBUTING.md`.

---

# Documentación relacionada

- `README.md`
- `03_ARCHITECTURE.md`
- `04_SYSTEM_DESIGN.md`
- `05_DATABASE.md`
- `06_API.md`

---

# ¡Listo!

Si todos los pasos se completaron correctamente, el entorno de desarrollo estará listo para comenzar a trabajar en **Legal AI Bolivia**.

=============================================
 Legal AI Bolivia - Instalación completada
=============================================

Frontend:
http://localhost:5173

Backend:
http://localhost:8000

Swagger:
http://localhost:8000/docs

ReDoc:
http://localhost:8000/redoc

Para comenzar a desarrollar consulte:

docs/02_INSTALL.md

=============================================