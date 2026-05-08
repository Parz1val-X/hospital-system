CREATE TABLE Rol (
    ID_Rol    SERIAL PRIMARY KEY,
    Nombre_Rol VARCHAR(50) NOT NULL UNIQUE  -- 'admin', 'medico', 'farmaceutico', etc.
);

CREATE TABLE Permiso (
    ID_Permiso    SERIAL PRIMARY KEY,
    Nombre_Permiso VARCHAR(100) NOT NULL UNIQUE  -- 'pacientes.crear', 'recetas.ver', etc.
);

-- Tabla de unión Rol ↔ Permiso
CREATE TABLE Rol_Permiso (
    ID_Rol     INT NOT NULL REFERENCES Rol(ID_Rol)    ON DELETE CASCADE,
    ID_Permiso INT NOT NULL REFERENCES Permiso(ID_Permiso) ON DELETE CASCADE,
    PRIMARY KEY (ID_Rol, ID_Permiso)
);

-- Usuario del sistema — ligado a una Persona (UK garantiza 1 usuario por persona)
CREATE TABLE Usuario (
    ID_Usuario      SERIAL PRIMARY KEY,
    ID_Persona      INT          NOT NULL UNIQUE REFERENCES Persona(ID_Persona),
    Email           VARCHAR(150) NOT NULL UNIQUE,
    Password_Hash   VARCHAR(255) NOT NULL,
    Activo          BOOLEAN      NOT NULL DEFAULT TRUE,
    Fecha_Creacion  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Tabla de unión Usuario ↔ Rol
CREATE TABLE Usuario_Rol (
    ID_Usuario       INT  NOT NULL REFERENCES Usuario(ID_Usuario) ON DELETE CASCADE,
    ID_Rol           INT  NOT NULL REFERENCES Rol(ID_Rol)         ON DELETE CASCADE,
    Fecha_Asignacion DATE NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (ID_Usuario, ID_Rol)
);