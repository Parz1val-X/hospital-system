CREATE TABLE Sesion_Usuario (
    ID_Sesion    SERIAL PRIMARY KEY,
    ID_Usuario   INT         NOT NULL REFERENCES Usuario(ID_Usuario),
    Fecha_Inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    Fecha_Fin    TIMESTAMPTZ,
    IP_Origen    INET,
    User_Agent   TEXT,
    Estado       VARCHAR(20) NOT NULL DEFAULT 'activa'
        CHECK (Estado IN ('activa', 'cerrada', 'expirada'))
);

-- Tabla de auditoría central — BIGSERIAL por volumen alto de registros
CREATE TABLE Auditoria (
    ID_Auditoria        BIGSERIAL   PRIMARY KEY,
    ID_Usuario          INT         REFERENCES Usuario(ID_Usuario),
    ID_Sesion           INT         REFERENCES Sesion_Usuario(ID_Sesion),
    Tabla_Afectada      VARCHAR(60) NOT NULL,
    Operacion           VARCHAR(10) NOT NULL CHECK (Operacion IN ('INSERT','UPDATE','DELETE')),
    ID_Registro_Afectado BIGINT,
    Valor_Anterior      JSONB,
    Valor_Nuevo         JSONB,
    Fecha_Hora          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    IP_Origen           INET
);

-- Índice para búsquedas rápidas por tabla y fecha
CREATE INDEX idx_auditoria_tabla    ON Auditoria(Tabla_Afectada);
CREATE INDEX idx_auditoria_fecha    ON Auditoria(Fecha_Hora DESC);
CREATE INDEX idx_auditoria_usuario  ON Auditoria(ID_Usuario);