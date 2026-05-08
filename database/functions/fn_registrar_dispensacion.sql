CREATE OR REPLACE FUNCTION fn_registrar_dispensacion(
    p_id_receta           INT,
    p_id_usuario          INT,
    p_id_medico_autorizante INT,
    p_observaciones       TEXT,
    -- Array de pares (id_lote, cantidad) como JSON
    p_detalle             JSONB
)
RETURNS INT   -- retorna el ID_Dispensacion creado
LANGUAGE plpgsql
AS $$
DECLARE
    v_id_dispensacion INT;
    v_item            JSONB;
    v_id_lote         INT;
    v_cantidad        INT;
    v_stock_actual    INT;
BEGIN
    INSERT INTO Dispensacion (
        ID_Receta, ID_Usuario, ID_Medico_Autorizante, Observaciones
    ) VALUES (
        p_id_receta, p_id_usuario, p_id_medico_autorizante, p_observaciones
    ) RETURNING ID_Dispensacion INTO v_id_dispensacion;

    -- 2. Procesar cada lote del detalle
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_detalle)
    LOOP
        v_id_lote  := (v_item->>'id_lote')::INT;
        v_cantidad := (v_item->>'cantidad')::INT;

        -- Verificar stock con bloqueo para evitar race conditions
        SELECT Cantidad_Stock INTO v_stock_actual
        FROM Lote_Inventario
        WHERE ID_Lote = v_id_lote
        FOR UPDATE;

        IF v_stock_actual IS NULL THEN
            RAISE EXCEPTION 'Lote % no encontrado', v_id_lote;
        END IF;

        IF v_stock_actual < v_cantidad THEN
            RAISE EXCEPTION 'Stock insuficiente en lote %: disponible=%, solicitado=%',
                v_id_lote, v_stock_actual, v_cantidad;
        END IF;

        -- Descontar stock
        UPDATE Lote_Inventario
        SET Cantidad_Stock = Cantidad_Stock - v_cantidad
        WHERE ID_Lote = v_id_lote;

        -- Insertar detalle
        INSERT INTO Detalle_Dispensacion (ID_Dispensacion, ID_Lote, Cantidad_Entregada)
        VALUES (v_id_dispensacion, v_id_lote, v_cantidad);
    END LOOP;

    RETURN v_id_dispensacion;
END;
$$;