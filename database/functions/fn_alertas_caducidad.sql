CREATE OR REPLACE FUNCTION fn_alertas_caducidad(p_dias INT DEFAULT 30)
RETURNS TABLE (
    id_lote         INT,
    numero_lote     VARCHAR,
    nombre_generico VARCHAR,
    concentracion   VARCHAR,
    fecha_caducidad DATE,
    dias_restantes  INT,
    cantidad_stock  INT
)
LANGUAGE sql
STABLE
AS $$
    SELECT
        li.ID_Lote,
        li.Numero_Lote,
        m.Nombre_Generico,
        m.Concentracion,
        li.Fecha_Caducidad,
        (li.Fecha_Caducidad - CURRENT_DATE)::INT AS dias_restantes,
        li.Cantidad_Stock
    FROM Lote_Inventario li
    JOIN Medicamento m ON li.ID_Medicamento = m.ID_Medicamento
    WHERE li.Fecha_Caducidad <= CURRENT_DATE + p_dias
      AND li.Fecha_Caducidad >= CURRENT_DATE
      AND li.Cantidad_Stock > 0
    ORDER BY li.Fecha_Caducidad ASC;
$$;