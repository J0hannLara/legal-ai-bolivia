-- Inicialización de la base de datos para Legal AI Bolivia

-- Habilitar extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Verificar que la base de datos existe
SELECT 'Base de datos configurada correctamente' AS status;

-- Crear esquemas adicionales si es necesario
-- CREATE SCHEMA IF NOT EXISTS legal;

-- Configurar permisos
GRANT ALL PRIVILEGES ON DATABASE legal_ai TO postgres;

-- Mensaje de éxito
DO $$
BEGIN
    RAISE NOTICE '✅ Base de datos Legal AI Bolivia inicializada correctamente';
END $$;