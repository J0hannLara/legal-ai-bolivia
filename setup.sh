#!/usr/bin/env bash
###############################################################################
# setup.sh
#
# Script de instalación automática e idempotente para "Legal AI Bolivia"
# Plataforma web de Inteligencia Artificial Jurídica (RAG + Agentes de IA)
#
# Uso:
#   chmod +x setup.sh
#   ./setup.sh
#
# Compatible con: Linux (Ubuntu/Debian/Fedora/Arch) y macOS
# Autor: Arquitectura DevOps - Legal AI Bolivia
###############################################################################

set -uo pipefail
# Nota: no usamos 'set -e' global porque queremos controlar los errores
# manualmente en cada función y mostrar mensajes claros al usuario.

###############################################################################
# 0. CONFIGURACIÓN GLOBAL Y COLORES
###############################################################################

# Colores para la consola (compatibles con la mayoría de terminales)
readonly COLOR_RESET="\033[0m"
readonly COLOR_RED="\033[0;31m"
readonly COLOR_GREEN="\033[0;32m"
readonly COLOR_YELLOW="\033[0;33m"
readonly COLOR_BLUE="\033[0;34m"
readonly COLOR_CYAN="\033[0;36m"
readonly COLOR_BOLD="\033[1m"

# Rutas y nombres del proyecto
readonly PROJECT_NAME="Legal AI Bolivia"
readonly ROOT_DIR="$(pwd)"
readonly BACKEND_DIR="${ROOT_DIR}/backend"
readonly FRONTEND_DIR="${ROOT_DIR}/frontend"
readonly DOCS_DIR="${ROOT_DIR}/docs"
readonly DOCKER_DIR="${ROOT_DIR}/docker"
readonly GITHUB_DIR="${ROOT_DIR}/.github"
readonly VENV_DIR="${BACKEND_DIR}/.venv"
readonly REQUIRED_PYTHON_MAJOR=3
readonly REQUIRED_PYTHON_MINOR=12
readonly OLLAMA_MODEL="qwen3"

# Contador global de errores críticos
CRITICAL_ERRORS=0

###############################################################################
# 1. FUNCIONES DE UTILIDAD (LOG / BANNER / PROGRESO)
###############################################################################

# Imprime un mensaje informativo
log_info() {
    echo -e "${COLOR_CYAN}[INFO]${COLOR_RESET} $1"
}

# Imprime un mensaje de éxito
log_success() {
    echo -e "${COLOR_GREEN}[OK]${COLOR_RESET}   $1"
}

# Imprime un mensaje de advertencia
log_warn() {
    echo -e "${COLOR_YELLOW}[WARN]${COLOR_RESET} $1"
}

# Imprime un mensaje de error
log_error() {
    echo -e "${COLOR_RED}[ERROR]${COLOR_RESET} $1"
}

# Imprime un encabezado de sección
log_section() {
    echo ""
    echo -e "${COLOR_BLUE}${COLOR_BOLD}=== $1 ===${COLOR_RESET}"
}

# Barra de progreso simple para procesos largos (instalaciones, etc.)
# Uso: show_spinner "<PID del proceso en background>" "<mensaje>"
show_spinner() {
    local pid="$1"
    local message="$2"
    local spin_chars='|/-\'
    local i=0

    while kill -0 "$pid" 2>/dev/null; do
        i=$(( (i + 1) % 4 ))
        printf "\r${COLOR_CYAN}[..]${COLOR_RESET} %s %s" "$message" "${spin_chars:$i:1}"
        sleep 0.15
    done
    printf "\r"
}

# Banner de bienvenida del proyecto
show_banner() {
    echo -e "${COLOR_BOLD}${COLOR_CYAN}"
    cat << "EOF"
   _                    _    _      _____   ____        _ _       _
  | |                  | |  | |    |  _  | |  _ \      | (_)     (_)
  | |     ___  __ _  __ _| |  / \   |_| |__| |_) | ___ | |___   ___  __ _
  | |    / _ \/ _` |/ _` | | / _ \ / _ \|  _ < / _ \| | \ \ / / |/ _` |
  | |___|  __/ (_| | (_| | |/ ___ \ (_) | |_) | (_) | | |\ V /| | (_| |
  |______\___|\__, |\__,_|_/_/   \_\___/|____/ \___/|_|_| \_/ |_|\__,_|
               __/ |      AI Jurídica :: RAG + Agentes de IA
              |___/
EOF
    echo -e "${COLOR_RESET}"
    echo -e "${COLOR_BOLD}  Instalador automático de ${PROJECT_NAME}${COLOR_RESET}"
    echo -e "  Bash Setup Script | $(date '+%Y-%m-%d %H:%M:%S')"
    echo ""
}

# Verifica el código de salida del último comando y detiene el script si falla
check_exit_code() {
    local exit_code=$1
    local error_message=$2
    if [ "$exit_code" -ne 0 ]; then
        log_error "$error_message"
        CRITICAL_ERRORS=$((CRITICAL_ERRORS + 1))
        return 1
    fi
    return 0
}

###############################################################################
# 2. VERIFICACIÓN DE REQUISITOS (Git, Python, Node, npm, Docker, Ollama)
###############################################################################

# Verifica que un comando exista en el PATH
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Verifica Git
Test-Git() {
    log_info "Verificando Git..."
    if command_exists git; then
        local version
        version=$(git --version)
        log_success "Git encontrado: ${version}"
        return 0
    else
        log_error "Git no está instalado. Instálalo desde https://git-scm.com/downloads"
        return 1
    fi
}

# Verifica Python >= 3.12
Test-Python() {
    log_info "Verificando Python >= ${REQUIRED_PYTHON_MAJOR}.${REQUIRED_PYTHON_MINOR}..."

    local python_bin=""
    if command_exists python3.12; then
        python_bin="python3.12"
    elif command_exists python3; then
        python_bin="python3"
    elif command_exists python; then
        python_bin="python"
    fi

    if [ -z "$python_bin" ]; then
        log_error "Python no está instalado. Instala Python ${REQUIRED_PYTHON_MAJOR}.${REQUIRED_PYTHON_MINOR}+ desde https://www.python.org/downloads/"
        return 1
    fi

    local version_str
    version_str=$("$python_bin" -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
    local major minor
    major=$(echo "$version_str" | cut -d. -f1)
    minor=$(echo "$version_str" | cut -d. -f2)

    if [ "$major" -gt "$REQUIRED_PYTHON_MAJOR" ] || { [ "$major" -eq "$REQUIRED_PYTHON_MAJOR" ] && [ "$minor" -ge "$REQUIRED_PYTHON_MINOR" ]; }; then
        log_success "Python ${version_str} encontrado (${python_bin})"
        # Exportamos el binario detectado para uso posterior
        export PYTHON_BIN="$python_bin"
        return 0
    else
        log_error "Se requiere Python >= ${REQUIRED_PYTHON_MAJOR}.${REQUIRED_PYTHON_MINOR}, se encontró ${version_str}"
        return 1
    fi
}

# Verifica Node.js
Test-Node() {
    log_info "Verificando Node.js..."
    if command_exists node; then
        local version
        version=$(node --version)
        log_success "Node.js encontrado: ${version}"
        return 0
    else
        log_error "Node.js no está instalado. Instálalo desde https://nodejs.org/"
        return 1
    fi
}

# Verifica npm
Test-Npm() {
    log_info "Verificando npm..."
    if command_exists npm; then
        local version
        version=$(npm --version)
        log_success "npm encontrado: v${version}"
        return 0
    else
        log_error "npm no está instalado. Suele instalarse junto con Node.js."
        return 1
    fi
}

# Verifica Docker
Test-Docker() {
    log_info "Verificando Docker..."
    if command_exists docker; then
        local version
        version=$(docker --version)
        log_success "Docker encontrado: ${version}"
        return 0
    else
        log_error "Docker no está instalado. Instálalo desde https://docs.docker.com/get-docker/"
        return 1
    fi
}

# Verifica Docker Compose (plugin v2)
Test-DockerCompose() {
    log_info "Verificando Docker Compose..."
    if docker compose version >/dev/null 2>&1; then
        local version
        version=$(docker compose version)
        log_success "Docker Compose encontrado: ${version}"
        return 0
    else
        log_error "Docker Compose (plugin v2) no está disponible. Actualiza Docker Desktop o instala el plugin 'docker-compose-plugin'."
        return 1
    fi
}

# Verifica Ollama
Test-Ollama() {
    log_info "Verificando Ollama..."
    if command_exists ollama; then
        local version
        version=$(ollama --version 2>/dev/null || echo "versión desconocida")
        log_success "Ollama encontrado: ${version}"
        return 0
    else
        log_error "Ollama no está instalado. Instálalo desde https://ollama.com/download"
        return 1
    fi
}

# Ejecuta todas las verificaciones de requisitos previos
Test-Requirements() {
    log_section "Verificando requisitos del sistema"

    local failed=0

    Test-Git || failed=1
    Test-Python || failed=1
    Test-Node || failed=1
    Test-Npm || failed=1
    Test-Docker || failed=1
    Test-DockerCompose || failed=1
    Test-Ollama || failed=1

    if [ "$failed" -eq 1 ]; then
        echo ""
        log_error "Faltan una o más dependencias obligatorias. Instálalas y vuelve a ejecutar el script."
        exit 1
    fi

    log_success "Todos los requisitos del sistema están satisfechos."
}

###############################################################################
# 3. CREACIÓN DE ESTRUCTURA DE CARPETAS (IDEMPOTENTE)
###############################################################################

Create-ProjectStructure() {
    log_section "Creando estructura de carpetas del proyecto"

    local dirs=("$BACKEND_DIR" "$FRONTEND_DIR" "$DOCS_DIR" "$DOCKER_DIR" "$GITHUB_DIR")

    for dir in "${dirs[@]}"; do
        if [ -d "$dir" ]; then
            log_warn "La carpeta ya existe, se omite: ${dir}"
        else
            mkdir -p "$dir"
            check_exit_code $? "No se pudo crear la carpeta: ${dir}"
            log_success "Carpeta creada: ${dir}"
        fi
    done
}

###############################################################################
# 4. BACKEND: ENTORNO VIRTUAL, DEPENDENCIAS Y REQUIREMENTS.TXT
###############################################################################

# Crea el entorno virtual de Python (idempotente)
Create-VirtualEnv() {
    log_info "Verificando entorno virtual en ${VENV_DIR}..."
    if [ -d "$VENV_DIR" ]; then
        log_warn "El entorno virtual ya existe, se omite su creación."
    else
        "$PYTHON_BIN" -m venv "$VENV_DIR"
        check_exit_code $? "No se pudo crear el entorno virtual." || return 1
        log_success "Entorno virtual creado en ${VENV_DIR}"
    fi
    return 0
}

# Instala el backend: venv, pip, dependencias y requirements.txt
Install-Backend() {
    log_section "Configurando backend (FastAPI + IA)"

    Create-VirtualEnv || return 1

    # Ruta al ejecutable pip/python dentro del venv (Linux/macOS)
    local venv_python="${VENV_DIR}/bin/python"
    local venv_pip="${VENV_DIR}/bin/pip"

    log_info "Actualizando pip..."
    "$venv_python" -m pip install --upgrade pip --quiet
    check_exit_code $? "No se pudo actualizar pip." || return 1
    log_success "pip actualizado correctamente."

    # Lista de dependencias del backend
    local backend_packages=(
        "fastapi"
        "uvicorn[standard]"
        "sqlalchemy"
        "alembic"
        "pydantic"
        "pydantic-settings"
        "python-jose[cryptography]"
        "passlib[bcrypt]"
        "python-dotenv"
        "python-multipart"
        "psycopg2-binary"
        "qdrant-client"
        "ollama"
        "llama-index"
        "langgraph"
        "paddleocr"
        "pymupdf"
        "pdfplumber"
    )

    log_info "Instalando dependencias del backend (esto puede tardar varios minutos)..."
    "$venv_pip" install --quiet "${backend_packages[@]}" > /tmp/legal_ai_backend_install.log 2>&1 &
    local install_pid=$!
    show_spinner "$install_pid" "Instalando paquetes de Python"
    wait "$install_pid"
    local install_status=$?

    if [ "$install_status" -ne 0 ]; then
        log_error "Falló la instalación de dependencias del backend. Revisa /tmp/legal_ai_backend_install.log"
        return 1
    fi
    log_success "Dependencias del backend instaladas correctamente."

    # Generar requirements.txt automáticamente
    log_info "Generando requirements.txt..."
    "$venv_pip" freeze > "${BACKEND_DIR}/requirements.txt"
    check_exit_code $? "No se pudo generar requirements.txt" || return 1
    log_success "requirements.txt generado en ${BACKEND_DIR}/requirements.txt"

    return 0
}

###############################################################################
# 5. FRONTEND: PROYECTO REACT + VITE + DEPENDENCIAS
###############################################################################

Install-Frontend() {
    log_section "Configurando frontend (React + Vite)"

    # Si ya existe package.json, asumimos que el proyecto Vite ya fue creado
    if [ -f "${FRONTEND_DIR}/package.json" ]; then
        log_warn "El proyecto frontend ya existe (package.json encontrado), se omite 'npm create vite'."
    else
        log_info "Creando proyecto React con Vite..."
        # --yes evita prompts interactivos; template react
        npm create vite@latest "$(basename "$FRONTEND_DIR")" -- --template react -- --yes < /dev/null > /tmp/legal_ai_vite_create.log 2>&1

        # Fallback: si el flag --yes no es soportado por la versión de create-vite, reintentamos sin él
        if [ ! -f "${FRONTEND_DIR}/package.json" ]; then
            log_warn "Reintentando creación de proyecto Vite con parámetros alternativos..."
            (cd "$ROOT_DIR" && npm create vite@latest "$(basename "$FRONTEND_DIR")" -- --template react < /dev/null) > /tmp/legal_ai_vite_create.log 2>&1
        fi

        if [ ! -f "${FRONTEND_DIR}/package.json" ]; then
            log_error "No se pudo crear el proyecto Vite. Revisa /tmp/legal_ai_vite_create.log"
            return 1
        fi
        log_success "Proyecto React + Vite creado en ${FRONTEND_DIR}"
    fi

    # Instalar dependencias base del proyecto (package.json)
    log_info "Instalando dependencias base de npm..."
    (cd "$FRONTEND_DIR" && npm install --silent) > /tmp/legal_ai_npm_install.log 2>&1 &
    local npm_pid=$!
    show_spinner "$npm_pid" "Instalando dependencias npm"
    wait "$npm_pid"
    check_exit_code $? "Fallo al instalar dependencias base de npm. Revisa /tmp/legal_ai_npm_install.log" || return 1
    log_success "Dependencias base de npm instaladas."

    # Instalar librerías adicionales requeridas
    local frontend_packages=(
        "axios"
        "@tanstack/react-query"
        "react-router-dom"
        "zod"
        "react-hook-form"
        "@hookform/resolvers"
    )

    log_info "Instalando librerías adicionales del frontend..."
    (cd "$FRONTEND_DIR" && npm install --silent "${frontend_packages[@]}") > /tmp/legal_ai_npm_extra.log 2>&1 &
    local extra_pid=$!
    show_spinner "$extra_pid" "Instalando axios, react-query, router, zod..."
    wait "$extra_pid"
    check_exit_code $? "Fallo al instalar librerías adicionales. Revisa /tmp/legal_ai_npm_extra.log" || return 1
    log_success "Librerías adicionales instaladas."

    # Instalar y configurar Tailwind CSS (idempotente)
    if [ -f "${FRONTEND_DIR}/tailwind.config.js" ]; then
        log_warn "Tailwind ya está configurado, se omite."
    else
        log_info "Instalando y configurando Tailwind CSS..."
        (cd "$FRONTEND_DIR" && npm install --silent -D tailwindcss postcss autoprefixer && npx tailwindcss init -p) > /tmp/legal_ai_tailwind.log 2>&1
        check_exit_code $? "Fallo al configurar Tailwind CSS. Revisa /tmp/legal_ai_tailwind.log" || return 1

        # Configurar el archivo tailwind.config.js para escanear el contenido correcto
        if [ -f "${FRONTEND_DIR}/tailwind.config.js" ]; then
            cat > "${FRONTEND_DIR}/tailwind.config.js" << 'TAILWIND_EOF'
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
TAILWIND_EOF
        fi

        # Asegurar directivas de Tailwind en el CSS principal
        local index_css="${FRONTEND_DIR}/src/index.css"
        if [ -f "$index_css" ]; then
            if ! grep -q "@tailwind base" "$index_css"; then
                { echo "@tailwind base;"; echo "@tailwind components;"; echo "@tailwind utilities;"; cat "$index_css"; } > "${index_css}.tmp"
                mv "${index_css}.tmp" "$index_css"
            fi
        fi

        log_success "Tailwind CSS configurado correctamente."
    fi

    return 0
}

###############################################################################
# 6. ARCHIVOS DE ENTORNO (.env), .gitignore Y GIT
###############################################################################

Create-Env() {
    log_section "Configurando archivos de entorno"

    if [ -f "${ROOT_DIR}/.env.example" ]; then
        if [ -f "${ROOT_DIR}/.env" ]; then
            log_warn "El archivo .env ya existe, se omite su creación."
        else
            cp "${ROOT_DIR}/.env.example" "${ROOT_DIR}/.env"
            check_exit_code $? "No se pudo crear el archivo .env" || return 1
            log_success "Archivo .env creado a partir de .env.example"
        fi
    else
        log_warn ".env.example no encontrado en la raíz del proyecto. Creando uno básico..."
        cat > "${ROOT_DIR}/.env.example" << 'ENV_EOF'
# ==========================================
# Variables de entorno - Legal AI Bolivia
# ==========================================

# Backend
ENVIRONMENT=development
SECRET_KEY=change-me-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=60

# Base de datos PostgreSQL
POSTGRES_USER=legalai
POSTGRES_PASSWORD=legalai
POSTGRES_DB=legalai_db
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
DATABASE_URL=postgresql://legalai:legalai@localhost:5432/legalai_db

# Qdrant (base vectorial)
QDRANT_HOST=localhost
QDRANT_PORT=6333

# Ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen3

# Frontend
VITE_API_BASE_URL=http://localhost:8000
ENV_EOF
        cp "${ROOT_DIR}/.env.example" "${ROOT_DIR}/.env"
        log_success "Archivos .env.example y .env creados con valores por defecto."
    fi

    return 0
}

Create-Gitignore() {
    log_info "Verificando archivo .gitignore..."
    if [ -f "${ROOT_DIR}/.gitignore" ]; then
        log_warn "El archivo .gitignore ya existe, se omite su creación."
    else
        cat > "${ROOT_DIR}/.gitignore" << 'GITIGNORE_EOF'
# Python
backend/.venv/
__pycache__/
*.pyc
*.pyo

# Node / Frontend
frontend/node_modules/
frontend/dist/

# Entornos
.env
.env.local

# Docker
docker/volumes/

# Sistema operativo / editores
.DS_Store
Thumbs.db
.vscode/
.idea/

# Logs
*.log
GITIGNORE_EOF
        check_exit_code $? "No se pudo crear .gitignore" || return 1
        log_success ".gitignore creado correctamente."
    fi
    return 0
}

Setup-Git() {
    log_section "Configurando repositorio Git"

    Create-Gitignore

    if [ -d "${ROOT_DIR}/.git" ]; then
        log_warn "El repositorio Git ya está inicializado, se omite 'git init'."
    else
        (cd "$ROOT_DIR" && git init) > /dev/null 2>&1
        check_exit_code $? "No se pudo inicializar el repositorio Git" || return 1
        log_success "Repositorio Git inicializado."
    fi
    return 0
}

###############################################################################
# 7. DOCKER COMPOSE
###############################################################################

Start-Docker() {
    log_section "Docker Compose"

    if [ ! -f "${ROOT_DIR}/docker-compose.yml" ]; then
        log_warn "No se encontró docker-compose.yml en la raíz del proyecto. Se omite este paso."
        return 0
    fi

    read -rp "$(echo -e "${COLOR_YELLOW}¿Desea levantar Docker Compose ahora? (Y/N): ${COLOR_RESET}")" respuesta
    case "$respuesta" in
        [Yy]*)
            log_info "Levantando servicios con Docker Compose..."
            (cd "$ROOT_DIR" && docker compose up -d)
            check_exit_code $? "Fallo al levantar Docker Compose." || return 1
            log_success "Servicios de Docker Compose levantados correctamente."
            ;;
        *)
            log_info "Se omitió el levantamiento de Docker Compose. Puedes hacerlo manualmente con: docker compose up -d"
            ;;
    esac
    return 0
}

###############################################################################
# 8. OLLAMA: VERIFICACIÓN Y DESCARGA DE MODELO QWEN3
###############################################################################

Download-Models() {
    log_section "Verificando modelo de IA (Ollama)"

    log_info "Comprobando si el modelo '${OLLAMA_MODEL}' ya está descargado..."

    if ollama list 2>/dev/null | grep -qi "${OLLAMA_MODEL}"; then
        log_success "El modelo '${OLLAMA_MODEL}' ya está disponible localmente."
        return 0
    fi

    log_warn "El modelo '${OLLAMA_MODEL}' no fue encontrado en Ollama."
    read -rp "$(echo -e "${COLOR_YELLOW}¿Desea descargar el modelo '${OLLAMA_MODEL}' ahora? (Y/N): ${COLOR_RESET}")" respuesta
    case "$respuesta" in
        [Yy]*)
            log_info "Descargando modelo '${OLLAMA_MODEL}' (esto puede tardar bastante según su conexión)..."
            ollama pull "${OLLAMA_MODEL}"
            check_exit_code $? "Fallo al descargar el modelo ${OLLAMA_MODEL}." || return 1
            log_success "Modelo '${OLLAMA_MODEL}' descargado correctamente."
            ;;
        *)
            log_info "Se omitió la descarga del modelo. Puedes descargarlo luego con: ollama pull ${OLLAMA_MODEL}"
            ;;
    esac
    return 0
}

###############################################################################
# 9. MENSAJE FINAL
###############################################################################

Show-Summary() {
    echo ""
    echo -e "${COLOR_GREEN}${COLOR_BOLD}✓ Instalación completada${COLOR_RESET}"
    echo ""
    echo -e "  ${COLOR_BOLD}Frontend:${COLOR_RESET}  http://localhost:5173"
    echo -e "  ${COLOR_BOLD}Backend:${COLOR_RESET}   http://localhost:8000"
    echo -e "  ${COLOR_BOLD}Swagger:${COLOR_RESET}   http://localhost:8000/docs"
    echo ""
    echo -e "${COLOR_CYAN}Para iniciar el backend manualmente:${COLOR_RESET}"
    echo "  source backend/.venv/bin/activate"
    echo "  cd backend && uvicorn app.main:app --reload"
    echo ""
    echo -e "${COLOR_CYAN}Para iniciar el frontend manualmente:${COLOR_RESET}"
    echo "  cd frontend && npm run dev"
    echo ""
}

###############################################################################
# 10. FUNCIÓN PRINCIPAL (ORQUESTADOR)
###############################################################################

Main() {
    show_banner

    # 1. Verificación de requisitos obligatorios
    Test-Requirements

    # 2. Estructura de carpetas
    Create-ProjectStructure

    # 3. Backend: venv + dependencias + requirements.txt
    Install-Backend || { log_error "Falló la configuración del backend."; exit 1; }

    # 4. Frontend: React + Vite + librerías
    Install-Frontend || { log_error "Falló la configuración del frontend."; exit 1; }

    # 5. Variables de entorno
    Create-Env || { log_error "Falló la configuración de variables de entorno."; exit 1; }

    # 6. Git y .gitignore
    Setup-Git || { log_error "Falló la configuración de Git."; exit 1; }

    # 7. Docker Compose (interactivo)
    Start-Docker

    # 8. Modelo de IA en Ollama (interactivo)
    Download-Models

    # 9. Resumen final
    Show-Summary
}

# Punto de entrada del script
Main "$@"