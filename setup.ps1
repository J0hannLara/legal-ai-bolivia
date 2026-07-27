<#
.SYNOPSIS
    Script de instalación automática e idempotente para "Legal AI Bolivia"
    Plataforma web de Inteligencia Artificial Jurídica (RAG + Agentes de IA)

.DESCRIPTION
    Verifica requisitos, crea la estructura del proyecto, instala backend
    (FastAPI + IA) y frontend (React + Vite), configura entorno, Git y
    Docker Compose, y descarga el modelo de IA en Ollama si es necesario.

.NOTES
    Compatible con: Windows PowerShell 7+ (pwsh)
    Uso:
        .\setup.ps1

    Autor: Arquitectura DevOps - Legal AI Bolivia
#>

#Requires -Version 7.0

# ---------------------------------------------------------------------------
# Configuración estricta de errores. Cada función maneja sus propios errores
# de forma explícita para dar mensajes claros al usuario (no usamos
# $ErrorActionPreference = 'Stop' de forma global para poder controlar el
# flujo con mensajes personalizados).
# ---------------------------------------------------------------------------
$ErrorActionPreference = 'Continue'

# ---------------------------------------------------------------------------
# 0. CONFIGURACIÓN GLOBAL
# ---------------------------------------------------------------------------

$Script:ProjectName        = "Legal AI Bolivia"
$Script:RootDir            = (Get-Location).Path
$Script:BackendDir         = Join-Path $RootDir "backend"
$Script:FrontendDir        = Join-Path $RootDir "frontend"
$Script:DocsDir            = Join-Path $RootDir "docs"
$Script:DockerDir          = Join-Path $RootDir "docker"
$Script:GithubDir          = Join-Path $RootDir ".github"
$Script:VenvDir            = Join-Path $BackendDir ".venv"
$Script:RequiredPyMajor    = 3
$Script:RequiredPyMinor    = 12
$Script:OllamaModel        = "qwen3"
$Script:DetectedPython     = $null

# ---------------------------------------------------------------------------
# 1. FUNCIONES DE UTILIDAD (LOG / BANNER)
# ---------------------------------------------------------------------------

function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] " -ForegroundColor Cyan -NoNewline
    Write-Host $Message
}

function Write-Success {
    param([string]$Message)
    Write-Host "[OK]   " -ForegroundColor Green -NoNewline
    Write-Host $Message
}

function Write-Warn {
    param([string]$Message)
    Write-Host "[WARN] " -ForegroundColor Yellow -NoNewline
    Write-Host $Message
}

function Write-ErrorMsg {
    param([string]$Message)
    Write-Host "[ERROR] " -ForegroundColor Red -NoNewline
    Write-Host $Message
}

function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "=== $Title ===" -ForegroundColor Blue -BackgroundColor Black
}

# Banner de bienvenida
function Show-Banner {
    Write-Host ""
    Write-Host @"
   _                      _         (_) ______      __        
  | |                    | |   _     __ |  _  |     | |(_)    (_)
  | |     ___  __ _  __ _| |  / \   |  ||_| |_/ ___ | |___   ___  __ _
  | |    / _ \/ _` |/ _` | | / _ \  |  ||  _ < / _ \| | \ \ / / |/ _  |
  | |___|  __/ (_| | (_| | |/ ___ \ |  || |_) | (_) | | |\ V /| | (_| |
  |______\___|\__, |\__,_|_/_/   \_\|__||____/ \___/|_|_| \_/ |_|\__,_|
               __/ |      AI Jurídica :: RAG + Agentes de IA
              |___/
"@ -ForegroundColor Cyan

    Write-Host "  Instalador automático de $ProjectName" -ForegroundColor White
    Write-Host "  PowerShell Setup Script | $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Write-Host ""
}

# Ejecuta un bloque de comando mostrando una barra de progreso mientras corre
function Invoke-WithProgress {
    param(
        [Parameter(Mandatory = $true)][scriptblock]$ScriptBlock,
        [Parameter(Mandatory = $true)][string]$Activity
    )

    $job = Start-Job -ScriptBlock $ScriptBlock

    $percent = 0
    while ($job.State -eq 'Running') {
        $percent = if ($percent -ge 95) { 10 } else { $percent + 5 }
        Write-Progress -Activity $Activity -Status "En progreso..." -PercentComplete $percent
        Start-Sleep -Milliseconds 300
    }

    Write-Progress -Activity $Activity -Completed
    $result = Receive-Job -Job $job -ErrorAction SilentlyContinue
    $jobState = $job.State
    Remove-Job -Job $job -Force
    return @{ State = $jobState; Output = $result }
}

# ---------------------------------------------------------------------------
# 2. VERIFICACIÓN DE REQUISITOS
# ---------------------------------------------------------------------------

function Test-CommandExists {
    param([string]$Command)
    return [bool](Get-Command $Command -ErrorAction SilentlyContinue)
}

function Test-Git {
    Write-Info "Verificando Git..."
    if (Test-CommandExists "git") {
        $version = git --version
        Write-Success "Git encontrado: $version"
        return $true
    }
    Write-ErrorMsg "Git no está instalado. Instálalo desde https://git-scm.com/downloads"
    return $false
}

function Test-Python {
    Write-Info "Verificando Python >= $RequiredPyMajor.$RequiredPyMinor..."

    $candidates = @("python", "python3", "py")
    foreach ($candidate in $candidates) {
        if (Test-CommandExists $candidate) {
            try {
                $versionOutput = & $candidate -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')" 2>$null
                if ($versionOutput) {
                    $parts   = $versionOutput.Trim().Split('.')
                    $major   = [int]$parts[0]
                    $minor   = [int]$parts[1]

                    if (($major -gt $RequiredPyMajor) -or ($major -eq $RequiredPyMajor -and $minor -ge $RequiredPyMinor)) {
                        Write-Success "Python $versionOutput encontrado ($candidate)"
                        $Script:DetectedPython = $candidate
                        return $true
                    }
                }
            } catch {
                continue
            }
        }
    }

    Write-ErrorMsg "Se requiere Python >= $RequiredPyMajor.$RequiredPyMinor. Instálalo desde https://www.python.org/downloads/"
    return $false
}

function Test-Node {
    Write-Info "Verificando Node.js..."
    if (Test-CommandExists "node") {
        $version = node --version
        Write-Success "Node.js encontrado: $version"
        return $true
    }
    Write-ErrorMsg "Node.js no está instalado. Instálalo desde https://nodejs.org/"
    return $false
}

function Test-Npm {
    Write-Info "Verificando npm..."
    if (Test-CommandExists "npm") {
        $version = npm --version
        Write-Success "npm encontrado: v$version"
        return $true
    }
    Write-ErrorMsg "npm no está instalado. Suele instalarse junto con Node.js."
    return $false
}

function Test-Docker {
    Write-Info "Verificando Docker..."
    if (Test-CommandExists "docker") {
        $version = docker --version
        Write-Success "Docker encontrado: $version"
        return $true
    }
    Write-ErrorMsg "Docker no está instalado. Instálalo desde https://docs.docker.com/get-docker/"
    return $false
}

function Test-DockerCompose {
    Write-Info "Verificando Docker Compose..."
    try {
        $version = docker compose version 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Docker Compose encontrado: $version"
            return $true
        }
    } catch {
        # Continúa hacia el mensaje de error
    }
    Write-ErrorMsg "Docker Compose (plugin v2) no está disponible. Actualiza Docker Desktop."
    return $false
}

function Test-Ollama {
    Write-Info "Verificando Ollama..."
    if (Test-CommandExists "ollama") {
        $version = & ollama --version 2>$null
        if (-not $version) { $version = "versión desconocida" }
        Write-Success "Ollama encontrado: $version"
        return $true
    }
    Write-ErrorMsg "Ollama no está instalado. Instálalo desde https://ollama.com/download"
    return $false
}

function Test-Requirements {
    Write-Section "Verificando requisitos del sistema"

    $checks = @(
        (Test-Git),
        (Test-Python),
        (Test-Node),
        (Test-Npm),
        (Test-Docker),
        (Test-DockerCompose),
        (Test-Ollama)
    )

    if ($checks -contains $false) {
        Write-Host ""
        Write-ErrorMsg "Faltan una o más dependencias obligatorias. Instálalas y vuelve a ejecutar el script."
        exit 1
    }

    Write-Success "Todos los requisitos del sistema están satisfechos."
}

# ---------------------------------------------------------------------------
# 3. ESTRUCTURA DE CARPETAS (IDEMPOTENTE)
# ---------------------------------------------------------------------------

function New-ProjectStructure {
    Write-Section "Creando estructura de carpetas del proyecto"

    $dirs = @($BackendDir, $FrontendDir, $DocsDir, $DockerDir, $GithubDir)

    foreach ($dir in $dirs) {
        if (Test-Path $dir) {
            Write-Warn "La carpeta ya existe, se omite: $dir"
        } else {
            try {
                New-Item -ItemType Directory -Path $dir -Force | Out-Null
                Write-Success "Carpeta creada: $dir"
            } catch {
                Write-ErrorMsg "No se pudo crear la carpeta: $dir - $($_.Exception.Message)"
            }
        }
    }
}

# ---------------------------------------------------------------------------
# 4. BACKEND: ENTORNO VIRTUAL, DEPENDENCIAS Y REQUIREMENTS.TXT
# ---------------------------------------------------------------------------

function New-VirtualEnv {
    Write-Info "Verificando entorno virtual en $VenvDir..."

    if (Test-Path $VenvDir) {
        Write-Warn "El entorno virtual ya existe, se omite su creación."
        return $true
    }

    try {
        & $Script:DetectedPython -m venv $VenvDir
        if ($LASTEXITCODE -ne 0) { throw "Código de salida no exitoso" }
        Write-Success "Entorno virtual creado en $VenvDir"
        return $true
    } catch {
        Write-ErrorMsg "No se pudo crear el entorno virtual: $($_.Exception.Message)"
        return $false
    }
}

function Install-Backend {
    Write-Section "Configurando backend (FastAPI + IA)"

    if (-not (New-VirtualEnv)) { return $false }

    # Rutas a los ejecutables dentro del venv en Windows
    $venvPython = Join-Path $VenvDir "Scripts\python.exe"
    $venvPip    = Join-Path $VenvDir "Scripts\pip.exe"

    if (-not (Test-Path $venvPython)) {
        Write-ErrorMsg "No se encontró el ejecutable de Python del entorno virtual: $venvPython"
        return $false
    }

    Write-Info "Actualizando pip..."
    & $venvPython -m pip install --upgrade pip --quiet
    if ($LASTEXITCODE -ne 0) {
        Write-ErrorMsg "No se pudo actualizar pip."
        return $false
    }
    Write-Success "pip actualizado correctamente."

    $backendPackages = @(
        "fastapi",
        "uvicorn[standard]",
        "sqlalchemy",
        "alembic",
        "pydantic",
        "pydantic-settings",
        "python-jose[cryptography]",
        "passlib[bcrypt]",
        "python-dotenv",
        "python-multipart",
        "psycopg2-binary",
        "qdrant-client",
        "ollama",
        "llama-index",
        "langgraph",
        "paddleocr",
        "pymupdf",
        "pdfplumber"
    )

    Write-Info "Instalando dependencias del backend (esto puede tardar varios minutos)..."
    $logFile = Join-Path $env:TEMP "legal_ai_backend_install.log"

    Invoke-WithProgress -Activity "Instalando paquetes de Python" -ScriptBlock {
        & $using:venvPip install --quiet @using:backendPackages *> $using:logFile
    } | Out-Null

    # Verificamos que la instalación fue exitosa comprobando que un paquete clave quedó instalado
    & $venvPip show fastapi *> $null
    if ($LASTEXITCODE -ne 0) {
        Write-ErrorMsg "Fallo al instalar dependencias del backend. Revisa $logFile"
        return $false
    }
    Write-Success "Dependencias del backend instaladas correctamente."

    Write-Info "Generando requirements.txt..."
    $requirementsPath = Join-Path $BackendDir "requirements.txt"
    & $venvPip freeze | Out-File -FilePath $requirementsPath -Encoding utf8
    if ($LASTEXITCODE -ne 0) {
        Write-ErrorMsg "No se pudo generar requirements.txt"
        return $false
    }
    Write-Success "requirements.txt generado en $requirementsPath"

    return $true
}

# ---------------------------------------------------------------------------
# 5. FRONTEND: PROYECTO REACT + VITE + DEPENDENCIAS
# ---------------------------------------------------------------------------

function Install-Frontend {
    Write-Section "Configurando frontend (React + Vite)"

    $packageJsonPath = Join-Path $FrontendDir "package.json"

    if (Test-Path $packageJsonPath) {
        Write-Warn "El proyecto frontend ya existe (package.json encontrado), se omite 'npm create vite'."
    } else {
        Write-Info "Creando proyecto React con Vite..."
        $frontendName = Split-Path $FrontendDir -Leaf
        Push-Location $RootDir
        try {
            $env:CI = "true"
            npm create vite@latest $frontendName -- --template react 2>&1 |
                Out-File -FilePath (Join-Path $env:TEMP "legal_ai_vite_create.log") -Encoding utf8
        } finally {
            Remove-Item Env:\CI -ErrorAction SilentlyContinue
            Pop-Location
        }

        if (-not (Test-Path $packageJsonPath)) {
            Write-ErrorMsg "No se pudo crear el proyecto Vite. Revisa $(Join-Path $env:TEMP 'legal_ai_vite_create.log')"
            return $false
        }
        Write-Success "Proyecto React + Vite creado en $FrontendDir"
    }

    Write-Info "Instalando dependencias base de npm..."
    Push-Location $FrontendDir
    try {
        npm install --silent *> (Join-Path $env:TEMP "legal_ai_npm_install.log")
        if ($LASTEXITCODE -ne 0) {
            Write-ErrorMsg "Fallo al instalar dependencias base de npm."
            return $false
        }
        Write-Success "Dependencias base de npm instaladas."

        $frontendPackages = @(
            "axios",
            "@tanstack/react-query",
            "react-router-dom",
            "zod",
            "react-hook-form",
            "@hookform/resolvers"
        )

        Write-Info "Instalando librerías adicionales del frontend (axios, react-query, router, zod)..."
        npm install --silent @frontendPackages *> (Join-Path $env:TEMP "legal_ai_npm_extra.log")
        if ($LASTEXITCODE -ne 0) {
            Write-ErrorMsg "Fallo al instalar librerías adicionales."
            return $false
        }
        Write-Success "Librerías adicionales instaladas."

        $tailwindConfigPath = Join-Path $FrontendDir "tailwind.config.js"
        if (Test-Path $tailwindConfigPath) {
            Write-Warn "Tailwind ya está configurado, se omite."
        } else {
            Write-Info "Instalando y configurando Tailwind CSS..."
            npm install --silent -D tailwindcss postcss autoprefixer *> (Join-Path $env:TEMP "legal_ai_tailwind.log")
            npx tailwindcss init -p *>> (Join-Path $env:TEMP "legal_ai_tailwind.log")

            if (-not (Test-Path $tailwindConfigPath)) {
                Write-ErrorMsg "Fallo al configurar Tailwind CSS. Revisa $(Join-Path $env:TEMP 'legal_ai_tailwind.log')"
                return $false
            }

            $tailwindConfigContent = @"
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
"@
            Set-Content -Path $tailwindConfigPath -Value $tailwindConfigContent -Encoding utf8

            $indexCssPath = Join-Path $FrontendDir "src\index.css"
            if (Test-Path $indexCssPath) {
                $existingContent = Get-Content $indexCssPath -Raw
                if ($existingContent -notmatch "@tailwind base") {
                    $newContent = "@tailwind base;`n@tailwind components;`n@tailwind utilities;`n" + $existingContent
                    Set-Content -Path $indexCssPath -Value $newContent -Encoding utf8
                }
            }

            Write-Success "Tailwind CSS configurado correctamente."
        }
    } finally {
        Pop-Location
    }

    return $true
}

# ---------------------------------------------------------------------------
# 6. ARCHIVOS DE ENTORNO (.env), .gitignore Y GIT
# ---------------------------------------------------------------------------

function New-EnvFile {
    Write-Section "Configurando archivos de entorno"

    $envExamplePath = Join-Path $RootDir ".env.example"
    $envPath        = Join-Path $RootDir ".env"

    if (-not (Test-Path $envExamplePath)) {
        Write-Warn ".env.example no encontrado en la raíz del proyecto. Creando uno básico..."
        $defaultEnvContent = @"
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
"@
        Set-Content -Path $envExamplePath -Value $defaultEnvContent -Encoding utf8
    }

    if (Test-Path $envPath) {
        Write-Warn "El archivo .env ya existe, se omite su creación."
    } else {
        Copy-Item -Path $envExamplePath -Destination $envPath
        Write-Success "Archivo .env creado a partir de .env.example"
    }

    return $true
}

function New-Gitignore {
    Write-Info "Verificando archivo .gitignore..."
    $gitignorePath = Join-Path $RootDir ".gitignore"

    if (Test-Path $gitignorePath) {
        Write-Warn "El archivo .gitignore ya existe, se omite su creación."
        return
    }

    $gitignoreContent = @"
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
"@
    Set-Content -Path $gitignorePath -Value $gitignoreContent -Encoding utf8
    Write-Success ".gitignore creado correctamente."
}

function Initialize-Git {
    Write-Section "Configurando repositorio Git"

    New-Gitignore

    $gitDir = Join-Path $RootDir ".git"
    if (Test-Path $gitDir) {
        Write-Warn "El repositorio Git ya está inicializado, se omite 'git init'."
        return $true
    }

    Push-Location $RootDir
    try {
        git init | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-ErrorMsg "No se pudo inicializar el repositorio Git."
            return $false
        }
        Write-Success "Repositorio Git inicializado."
        return $true
    } finally {
        Pop-Location
    }
}

# ---------------------------------------------------------------------------
# 7. DOCKER COMPOSE
# ---------------------------------------------------------------------------

function Start-DockerCompose {
    Write-Section "Docker Compose"

    $composeFilePath = Join-Path $RootDir "docker-compose.yml"
    if (-not (Test-Path $composeFilePath)) {
        Write-Warn "No se encontró docker-compose.yml en la raíz del proyecto. Se omite este paso."
        return
    }

    $respuesta = Read-Host "¿Desea levantar Docker Compose ahora? (Y/N)"
    if ($respuesta -match '^[Yy]') {
        Write-Info "Levantando servicios con Docker Compose..."
        Push-Location $RootDir
        try {
            docker compose up -d
            if ($LASTEXITCODE -ne 0) {
                Write-ErrorMsg "Fallo al levantar Docker Compose."
                return
            }
            Write-Success "Servicios de Docker Compose levantados correctamente."
        } finally {
            Pop-Location
        }
    } else {
        Write-Info "Se omitió el levantamiento de Docker Compose. Puedes hacerlo manualmente con: docker compose up -d"
    }
}

# ---------------------------------------------------------------------------
# 8. OLLAMA: VERIFICACIÓN Y DESCARGA DE MODELO QWEN3
# ---------------------------------------------------------------------------

function Get-OllamaModels {
    Write-Section "Verificando modelo de IA (Ollama)"

    Write-Info "Comprobando si el modelo '$OllamaModel' ya está descargado..."

    $modelsList = & ollama list 2>$null
    if ($modelsList -match $OllamaModel) {
        Write-Success "El modelo '$OllamaModel' ya está disponible localmente."
        return
    }

    Write-Warn "El modelo '$OllamaModel' no fue encontrado en Ollama."
    $respuesta = Read-Host "¿Desea descargar el modelo '$OllamaModel' ahora? (Y/N)"
    if ($respuesta -match '^[Yy]') {
        Write-Info "Descargando modelo '$OllamaModel' (esto puede tardar bastante según su conexión)..."
        ollama pull $OllamaModel
        if ($LASTEXITCODE -ne 0) {
            Write-ErrorMsg "Fallo al descargar el modelo $OllamaModel."
            return
        }
        Write-Success "Modelo '$OllamaModel' descargado correctamente."
    } else {
        Write-Info "Se omitió la descarga del modelo. Puedes descargarlo luego con: ollama pull $OllamaModel"
    }
}

# ---------------------------------------------------------------------------
# 9. MENSAJE FINAL
# ---------------------------------------------------------------------------

function Show-Summary {
    Write-Host ""
    Write-Host "✓ Instalación completada" -ForegroundColor Green -BackgroundColor Black
    Write-Host ""
    Write-Host "  Frontend:  http://localhost:5173"
    Write-Host "  Backend:   http://localhost:8000"
    Write-Host "  Swagger:   http://localhost:8000/docs"
    Write-Host ""
    Write-Host "Para iniciar el backend manualmente:" -ForegroundColor Cyan
    Write-Host "  .\backend\.venv\Scripts\Activate.ps1"
    Write-Host "  cd backend; uvicorn app.main:app --reload"
    Write-Host ""
    Write-Host "Para iniciar el frontend manualmente:" -ForegroundColor Cyan
    Write-Host "  cd frontend; npm run dev"
    Write-Host ""
}

# ---------------------------------------------------------------------------
# 10. FUNCIÓN PRINCIPAL (ORQUESTADOR)
# ---------------------------------------------------------------------------

function Main {
    Show-Banner

    # 1. Verificación de requisitos obligatorios
    Test-Requirements

    # 2. Estructura de carpetas
    New-ProjectStructure

    # 3. Backend: venv + dependencias + requirements.txt
    if (-not (Install-Backend)) {
        Write-ErrorMsg "Falló la configuración del backend."
        exit 1
    }

    # 4. Frontend: React + Vite + librerías
    if (-not (Install-Frontend)) {
        Write-ErrorMsg "Falló la configuración del frontend."
        exit 1
    }

    # 5. Variables de entorno
    if (-not (New-EnvFile)) {
        Write-ErrorMsg "Falló la configuración de variables de entorno."
        exit 1
    }

    # 6. Git y .gitignore
    if (-not (Initialize-Git)) {
        Write-ErrorMsg "Falló la configuración de Git."
        exit 1
    }

    # 7. Docker Compose (interactivo)
    Start-DockerCompose

    # 8. Modelo de IA en Ollama (interactivo)
    Get-OllamaModels

    # 9. Resumen final
    Show-Summary
}

# Punto de entrada del script
Main