-- Catalogo de estados de cita
CREATE TABLE Estado_Cita (
    ID_Estado  SERIAL PRIMARY KEY,
    Descripcion VARCHAR(50) NOT NULL UNIQUE  -- 'programada','completada','cancelada','no_asistio'
);

-- Cita medica
-- UNIQUE (ID_Personal, Fecha_Hora) evita que el mismo médico tenga dos citas al mismo tiempo
CREATE TABLE Cita (
    ID_Cita    SERIAL PRIMARY KEY,
    ID_Paciente INT         NOT NULL REFERENCES Paciente(ID_Paciente),
    ID_Personal INT         NOT NULL REFERENCES Personal(ID_Personal),
    Fecha_Hora  TIMESTAMPTZ NOT NULL,
    ID_Estado   INT         NOT NULL REFERENCES Estado_Cita(ID_Estado),
    UNIQUE (ID_Personal, Fecha_Hora)
);

-- Una cita puede generar una consulta
CREATE TABLE Consulta (
    ID_Consulta         SERIAL PRIMARY KEY,
    ID_Cita             INT  NOT NULL UNIQUE REFERENCES Cita(ID_Cita),
    Sintomas_Subjetivos TEXT
);

-- CatAlogo extensible de tipos de signos vitales
CREATE TABLE Tipo_Signo_Vital (
    ID_Tipo INT         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    Nombre  VARCHAR(80) NOT NULL UNIQUE,  -- 'PresiOn arterial', 'Temperatura', etc.
    Unidad  VARCHAR(20)                   -- 'mmHg', '°C', 'bpm'
);

-- Signo vital medido en una consulta
CREATE TABLE Signo_Vital (
    ID_Signo    SERIAL  PRIMARY KEY,
    ID_Consulta INT     NOT NULL REFERENCES Consulta(ID_Consulta) ON DELETE CASCADE,
    ID_Tipo     INT     NOT NULL REFERENCES Tipo_Signo_Vital(ID_Tipo),
    Valor       NUMERIC(7,2) NOT NULL,
    UNIQUE (ID_Consulta, ID_Tipo)
);

-- Catálogo CIE-10
CREATE TABLE Catalogo_CIE10 (
    Codigo_CIE10          VARCHAR(10)  PRIMARY KEY,
    Descripcion_Enfermedad VARCHAR(300) NOT NULL
);

-- N consultas ↔ M códigos CIE-10
CREATE TABLE Diagnostico_Consulta (
    ID_Consulta          INT         NOT NULL REFERENCES Consulta(ID_Consulta) ON DELETE CASCADE,
    Codigo_CIE10         VARCHAR(10) NOT NULL REFERENCES Catalogo_CIE10(Codigo_CIE10),
    Observaciones_Medicas TEXT,
    PRIMARY KEY (ID_Consulta, Codigo_CIE10)
);