# Arquitectura del Sistema

**Proyecto:** Legal AI Bolivia

**Versión:** 0.1

**Última actualización:** Julio 2026

---

# Introducción

Este documento describe la arquitectura general de **Legal AI Bolivia**, una plataforma web basada en Inteligencia Artificial diseñada para facilitar el acceso a información jurídica mediante un sistema de consultas inteligentes.

El objetivo principal de esta arquitectura es proporcionar una base sólida, modular y escalable que permita desarrollar nuevas funcionalidades sin afectar la estabilidad del sistema.

Durante la hackatón se implementará una versión simplificada (MVP), manteniendo una estructura preparada para evolucionar hacia una plataforma de mayor alcance.

---

# Objetivos de la Arquitectura

La arquitectura busca cumplir los siguientes principios:

- Modularidad.
- Escalabilidad.
- Mantenibilidad.
- Separación de responsabilidades.
- Facilidad para pruebas.
- Facilidad de despliegue.
- Integración sencilla con modelos de IA.

---

# Arquitectura General

El sistema estará compuesto por tres grandes componentes.

```text
Frontend (React)

↓

Backend (FastAPI)

↓

Servicios
    • Base de datos
    • IA
    • Vector Database
    • OCR
```

---

# Arquitectura General

```mermaid
graph TD

U[Usuario]

U --> R[Frontend React]

R --> API[FastAPI]

API --> DB[(PostgreSQL)]

API --> AI[Motor IA]

AI --> LLM[Ollama]

AI --> VDB[Qdrant]

API --> DOC[Procesamiento de documentos]
```

---

# Arquitectura por Capas

```text
┌──────────────────────────────┐
│        Presentación          │
│ React + Vite                 │
└──────────────┬───────────────┘
               │
┌──────────────▼───────────────┐
│        API REST              │
│ FastAPI                      │
└──────────────┬───────────────┘
               │
┌──────────────▼───────────────┐
│   Lógica de Negocio          │
│ Servicios y Casos de Uso     │
└──────────────┬───────────────┘
               │
┌──────────────▼───────────────┐
│ Infraestructura              │
│ PostgreSQL                   │
│ Qdrant                       │
│ Ollama                       │
└──────────────────────────────┘
```

---

# Tecnologías

## Frontend

| Tecnología | Uso |
|------------|-----|
| React | Interfaz de usuario |
| Vite | Bundler |
| React Router | Navegación |
| Axios | Comunicación HTTP |
| TanStack Query | Gestión de consultas |
| Tailwind CSS | Estilos |
| React Hook Form | Formularios |
| Zod | Validaciones |

---

## Backend

| Tecnología | Uso |
|------------|-----|
| Python | Lenguaje principal |
| FastAPI | API REST |
| SQLAlchemy | ORM |
| Alembic | Migraciones |
| Pydantic | Validaciones |
| JWT | Autenticación |

---

## Inteligencia Artificial

| Tecnología | Uso |
|------------|-----|
| Ollama | Ejecución local de modelos |
| Qwen3 | Modelo de lenguaje |
| LlamaIndex | Integración RAG |
| LangGraph | Orquestación de IA |

---

## Base de Datos

| Tecnología | Uso |
|------------|-----|
| PostgreSQL | Datos de la aplicación |
| Qdrant | Base vectorial |

---

# Organización del Proyecto

```text
legal-ai-bolivia/

backend/
frontend/
docs/
docker/
```

---

# Arquitectura del Frontend

El frontend será una aplicación SPA desarrollada con React.

Su responsabilidad será:

- Mostrar la interfaz.
- Gestionar autenticación.
- Administrar rutas.
- Consumir la API.
- Mostrar conversaciones.
- Mostrar resultados de búsqueda.

### Estructura inicial

```text
frontend/

src/

assets/

components/

pages/

layouts/

hooks/

services/

context/

routes/

types/

utils/
```

---

# Arquitectura del Backend

El backend seguirá una arquitectura modular basada en dominios funcionales.

Cada módulo contendrá su propia lógica de negocio.

```text
backend/

app/

api/

auth/

users/

chat/

legal/

documents/

ai/

rag/

database/

models/

schemas/

repositories/

services/

core/

utils/

prompts/
```

---

# Responsabilidad de los módulos

## auth

Autenticación y autorización.

---

## users

Gestión de usuarios.

---

## chat

Conversaciones con la IA.

---

## legal

Procesamiento de consultas jurídicas.

---

## documents

Carga y procesamiento de documentos.

---

## ai

Comunicación con los modelos de IA.

---

## rag

Recuperación de información jurídica.

---

## database

Conexión con PostgreSQL.

---

## services

Reglas de negocio.

---

## repositories

Acceso a datos.

---

## schemas

Validaciones mediante Pydantic.

---

## models

Modelos de SQLAlchemy.

---

## prompts

Prompts utilizados por la IA.

---

# Flujo General de una Consulta

```mermaid
sequenceDiagram

actor Usuario

Usuario->>Frontend: Realiza una pregunta

Frontend->>Backend: POST /chat

Backend->>AI: Procesar consulta

AI->>LLM: Generar respuesta

LLM-->>AI: Respuesta

AI-->>Backend: Resultado

Backend-->>Frontend: JSON

Frontend-->>Usuario: Mostrar respuesta
```

---

# Principios de Diseño

Durante el desarrollo del proyecto se seguirán los siguientes principios:

- Separación de responsabilidades.
- Código modular.
- Bajo acoplamiento.
- Alta cohesión.
- Componentes reutilizables.
- Arquitectura preparada para crecimiento.
- Documentación continua.

---

# Escalabilidad

Aunque el MVP utilizará un backend monolítico modular, la arquitectura permitirá evolucionar hacia una solución distribuida.

Ejemplo:

```text
Frontend

↓

API Gateway

↓

Auth Service

↓

Legal Service

↓

Chat Service

↓

AI Service

↓

Document Service
```

Esta transición podrá realizarse sin modificar el frontend, ya que toda la comunicación se realizará mediante APIs.

---

# Seguridad

Desde las primeras versiones del proyecto se contemplan los siguientes aspectos:

- Autenticación mediante JWT.
- Validación de datos de entrada.
- Variables de entorno para información sensible.
- Separación entre lógica de negocio y acceso a datos.
- Comunicación mediante HTTPS en producción.

La gestión avanzada de seguridad se documentará en `SECURITY.md`.

---

# Próximos Documentos

La arquitectura presentada en este documento constituye la base del sistema.

Los siguientes documentos ampliarán esta información:

- **04_SYSTEM_DESIGN.md** – Flujos completos del sistema.
- **05_DATABASE.md** – Modelo de datos.
- **06_API.md** – Endpoints REST.
- **07_RAG.md** – Arquitectura de recuperación de información.
- **08_AGENTS.md** – Diseño de agentes de IA.
- **09_DEPLOYMENT.md** – Estrategia de despliegue.

---

# Conclusión

La arquitectura de **Legal AI Bolivia** está diseñada para ofrecer una base sólida para el desarrollo del MVP durante la hackatón y facilitar su evolución hacia una plataforma de mayor escala. La elección de tecnologías como React, FastAPI, PostgreSQL, Qdrant y Ollama permite combinar un desarrollo ágil con una arquitectura preparada para incorporar nuevas funcionalidades de inteligencia artificial, procesamiento documental y recuperación de información jurídica de forma modular y mantenible.