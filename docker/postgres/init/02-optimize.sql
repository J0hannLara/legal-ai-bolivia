-- Optimizaciones para Legal AI Bolivia

-- Configurar parámetros de rendimiento
ALTER SYSTEM SET max_connections = 200;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '768MB';
ALTER SYSTEM SET work_mem = '8MB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
ALTER SYSTEM SET wal_buffers = '16MB';
ALTER SYSTEM SET checkpoint_completion_target = 0.9;
ALTER SYSTEM SET wal_compression = 'on';
ALTER SYSTEM SET default_statistics_target = 100;

-- Crear índices para mejorar rendimiento
-- (Esto se hará en las migraciones, pero dejamos preparado)

-- Crear función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear función para logging de auditoría
CREATE OR REPLACE FUNCTION audit_log_function()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (
        user_id,
        action,
        entity,
        entity_id,
        created_at
    ) VALUES (
        current_setting('app.current_user_id', TRUE)::UUID,
        TG_OP,
        TG_TABLE_NAME,
        NEW.id,
        NOW()
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
    RAISE NOTICE '✅ Optimizaciones de PostgreSQL aplicadas correctamente';
END $$;