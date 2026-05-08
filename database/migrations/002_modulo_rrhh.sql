CREATE TABLE Departamento (
    ID_Departamento    SERIAL PRIMARY KEY,
    Nombre_Departamento VARCHAR(100) NOT NULL UNIQUE
);

-- Personal médico/administrativo — una persona puede ser solo un empleado (UK en ID_Persona)
CREATE TABLE Personal (
    ID_Personal          SERIAL PRIMARY KEY,
    ID_Persona           INT         NOT NULL UNIQUE REFERENCES Persona(ID_Persona),
    ID_Departamento      INT         NOT NULL REFERENCES Departamento(ID_Departamento),
    Licencia_Profesional VARCHAR(50) NOT NULL UNIQUE,
    Fecha_Contratacion   DATE        NOT NULL DEFAULT CURRENT_DATE
);

-- Catálogo de grupos sanguíneos
CREATE TABLE Grupo_Sanguineo (
    ID_Grupo_Sanguineo SERIAL PRIMARY KEY,
    Descripcion        VARCHAR(10) NOT NULL UNIQUE  -- 'A+', 'O-', etc.
);

-- Paciente — también es una Persona, con grupo sanguíneo
CREATE TABLE Paciente (
    ID_Paciente        SERIAL PRIMARY KEY,
    ID_Persona         INT NOT NULL UNIQUE REFERENCES Persona(ID_Persona),
    ID_Grupo_Sanguineo INT NOT NULL REFERENCES Grupo_Sanguineo(ID_Grupo_Sanguineo)
);