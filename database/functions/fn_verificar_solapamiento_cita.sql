CREATE OR REPLACE FUNCTION fn_verificar_solapamiento_cita()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_solapamiento INT;
BEGIN
    -- Buscar otra cita del mismo médico en la misma hora
    SELECT COUNT(*) INTO v_solapamiento
    FROM Cita
    WHERE ID_Personal = NEW.ID_Personal
      AND Fecha_Hora  = NEW.Fecha_Hora
      AND ID_Cita    <> COALESCE(OLD.ID_Cita, -1);

    IF v_solapamiento > 0 THEN
        RAISE EXCEPTION 'El médico (ID=%) ya tiene una cita registrada para el horario %',
            NEW.ID_Personal, NEW.Fecha_Hora;
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_solapamiento_cita
BEFORE INSERT OR UPDATE ON Cita
FOR EACH ROW EXECUTE FUNCTION fn_verificar_solapamiento_cita();