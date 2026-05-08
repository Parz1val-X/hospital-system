CREATE OR REPLACE FUNCTION fn_auditoria()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_usuario_id INT;
    v_sesion_id  INT;
    v_old_data   JSONB;
    v_new_data   JSONB;
BEGIN
    -- El backend establece estas variables por request con SET LOCAL
    BEGIN
        v_usuario_id := current_setting('app.current_user_id', true)::INT;
    EXCEPTION WHEN OTHERS THEN
        v_usuario_id := NULL;
    END;

    BEGIN
        v_sesion_id := current_setting('app.current_session_id', true)::INT;
    EXCEPTION WHEN OTHERS THEN
        v_sesion_id := NULL;
    END;

    IF TG_OP = 'DELETE' THEN
        v_old_data := to_jsonb(OLD);
        v_new_data := NULL;
    ELSIF TG_OP = 'INSERT' THEN
        v_old_data := NULL;
        v_new_data := to_jsonb(NEW);
    ELSE  -- UPDATE
        v_old_data := to_jsonb(OLD);
        v_new_data := to_jsonb(NEW);
    END IF;

    INSERT INTO Auditoria (
        ID_Usuario,
        ID_Sesion,
        Tabla_Afectada,
        Operacion,
        ID_Registro_Afectado,
        Valor_Anterior,
        Valor_Nuevo,
        IP_Origen
    ) VALUES (
        v_usuario_id,
        v_sesion_id,
        TG_TABLE_NAME,
        TG_OP,
        CASE
            WHEN TG_OP = 'DELETE' THEN (to_jsonb(OLD) ->> (TG_ARGV[0]))::BIGINT
            ELSE (to_jsonb(NEW) ->> (TG_ARGV[0]))::BIGINT
        END,
        v_old_data,
        v_new_data,
        inet_client_addr()
    );

    RETURN NEW;
END;
$$;