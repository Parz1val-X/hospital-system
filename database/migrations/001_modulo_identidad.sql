-- Catálogo de países
CREATE TABLE Pais (
    ID_Pais     SERIAL PRIMARY KEY,
    Nombre_Pais VARCHAR(100) NOT NULL UNIQUE
);

-- Ciudad depende de País
CREATE TABLE Ciudad (
    ID_Ciudad    SERIAL PRIMARY KEY,
    Nombre_Ciudad VARCHAR(100) NOT NULL,
    ID_Pais      INT NOT NULL REFERENCES Pais(ID_Pais),
    UNIQUE (Nombre_Ciudad, ID_Pais)
);

-- Persona — entidad central de identidad
CREATE TABLE Persona (
    ID_Persona          SERIAL PRIMARY KEY,
    Documento_Identidad VARCHAR(30)  NOT NULL UNIQUE,
    Nombres             VARCHAR(100) NOT NULL,
    Apellidos           VARCHAR(100) NOT NULL,
    Fecha_Nacimiento    DATE         NOT NULL,
    ID_Ciudad           INT          NOT NULL REFERENCES Ciudad(ID_Ciudad),
    Direccion_Calle     VARCHAR(200)
);

-- Telefonos multivaluados 
CREATE TABLE Telefono_Persona (
    ID_Persona      INT         NOT NULL REFERENCES Persona(ID_Persona) ON DELETE CASCADE,
    Numero_Telefono VARCHAR(20) NOT NULL,
    PRIMARY KEY (ID_Persona, Numero_Telefono)
);