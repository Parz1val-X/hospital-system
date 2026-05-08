CREATE OR REPLACE FUNCTION fn_cerrar_sesiones_expiradas(p_horas INT DEFAULT 8)
RETURNS INT  -- retorna el número de sesiones cerradas
LANGUAGE plpgsql
AS $$
DECLARE
    v_cerradas INT;
BEGIN
    UPDATE Sesion_Usuario
    SET Estado    = 'expirada',
        Fecha_Fin = NOW()
    WHERE Estado     = 'activa'
      AND Fecha_Inicio < NOW() - (p_horas || ' hours')::INTERVAL;

    GET DIAGNOSTICS v_cerradas = ROW_COUNT;
    RETURN v_cerradas;
END;
$$;