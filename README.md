# ⚖️ Legal AI Bolivia

<p align="center">

![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=for-the-badge&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql)
![Qdrant](https://img.shields.io/badge/Qdrant-VectorDB-FF6B00?style=for-the-badge)
![Ollama](https://img.shields.io/badge/Ollama-LLM-black?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</p>

---

## Descripción

**Legal AI Bolivia** es una plataforma web de Inteligencia Artificial diseñada para brindar orientación jurídica accesible a la población boliviana.

El sistema permite a cualquier ciudadano realizar consultas sobre procedimientos legales, comprender documentos judiciales, recibir orientación paso a paso y obtener referencias a la normativa vigente, utilizando modelos de IA, búsqueda semántica (RAG) y procesamiento inteligente de documentos.

El objetivo del proyecto es reducir las barreras de acceso a la información jurídica, especialmente para personas que no cuentan con asesoramiento inmediato o viven en zonas rurales.

> **Importante**
>
> La plataforma tiene fines informativos y educativos. No reemplaza el asesoramiento de un abogado ni constituye asistencia legal oficial.

---

# Objetivos

- Facilitar el acceso a información jurídica confiable.
- Explicar procesos legales utilizando lenguaje sencillo.
- Guiar al ciudadano según el tipo de procedimiento.
- Analizar documentos judiciales mediante IA.
- Consultar leyes y normativa boliviana utilizando RAG.
- Construir una plataforma escalable para futuras integraciones con instituciones públicas.

---

# Funcionalidades previstas

## MVP (Hackathon)

- Chat inteligente
- Consultas jurídicas
- Referencias legales
- Explicación de artículos
- Historial de conversaciones
- Autenticación de usuarios

---

## Próximas versiones

- OCR para documentos escaneados
- Análisis de notificaciones judiciales
- Seguimiento de procesos
- Recordatorios de plazos
- Traducción a idiomas originarios
- Consulta por voz
- Panel para abogados
- Jurisprudencia
- Generación asistida de documentos

---

# Arquitectura

```
Usuario
      │
      ▼
React + Vite
      │
 REST API
      │
      ▼
 FastAPI
      │
      ▼
 AI Orchestrator
      │
 ┌────┼───────────────┐
 │    │               │
 ▼    ▼               ▼
RAG  OCR      Prompt Builder
 │
 ▼
Qdrant
 │
 ▼
Embeddings
 │
 ▼
Ollama (Qwen3)
 │
 ▼
Respuesta Inteligente
```

---

# Tecnologías

## Frontend

- React
- Vite
- Tailwind CSS
- Axios
- TanStack Query
- React Router
- React Hook Form
- Zod

---

## Backend

- Python 3.12+
- FastAPI
- SQLAlchemy
- Alembic
- Pydantic
- JWT
- AsyncIO

---

## Inteligencia Artificial

- Ollama
- Qwen3
- LlamaIndex
- LangGraph

---

## Procesamiento documental

- PaddleOCR
- PyMuPDF
- pdfplumber

---

## Bases de datos

- PostgreSQL
- Qdrant

---

## DevOps

- Docker
- Docker Compose
- GitHub Actions (próximamente)

---

# Estructura del proyecto

```
legal-ai-bolivia/

backend/
frontend/
docs/
docker/

README.md
docker-compose.yml
setup.ps1
setup.sh
```

---

# Instalación

Próximamente se podrá instalar mediante:

Windows

```powershell
.\setup.ps1
```

Linux / macOS

```bash
chmod +x setup.sh
./setup.sh
```

---

# Documentación

Toda la documentación se encuentra dentro de:

```
docs/
```

Contendrá:

- Arquitectura
- API
- Base de datos
- Instalación
- Agentes IA
- RAG
- Roadmap

---

# Visión

Legal AI Bolivia busca convertirse en una plataforma de referencia para facilitar el acceso a la información jurídica mediante Inteligencia Artificial, promoviendo una justicia más accesible, comprensible y cercana para toda la población.

---

# Contribuciones

Las contribuciones son bienvenidas.

Consulta la guía de contribución cuando esté disponible.

---

# Roadmap

## v0.1

- Arquitectura
- Backend
- Frontend
- Chat IA

## v0.2

- OCR
- PDFs
- RAG

## v0.3

- Agentes IA
- Seguimiento de casos

## v1.0

- Plataforma pública

---

# Licencia

Este proyecto se distribuye bajo la licencia MIT.