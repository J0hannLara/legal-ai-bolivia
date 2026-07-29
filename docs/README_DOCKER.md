# 📦 Docker Setup para Legal AI Bolivia

## 🚀 Inicio Rápido

# 1. Clonar el repositorio
```bash
git clone <repo-url>
cd legal-ai-bolivia
```

# 2. Iniciar con Docker


docker-compose up -d --build    
docker-compose up -d "para iniciar sin contruir la aplicación"    

cd backend
.venv\Scripts\Activate.ps1      
uvicorn app.main:app --host 0.0.0.0 --port 8000


# 3. Acceder a la aplicación
# FastAPI: http://localhost:8000
# Swagger: http://localhost:8000/api/docs
# pgAdmin: http://localhost:5050