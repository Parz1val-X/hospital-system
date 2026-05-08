CREATE TABLE Forma_Farmaceutica (
    ID_Forma   SERIAL PRIMARY KEY,
    Descripcion VARCHAR(60) NOT NULL UNIQUE  -- 'tableta', 'jarabe', 'inyectable', etc.
);

-- Medicamento
CREATE TABLE Medicamento (
    ID_Medicamento  SERIAL PRIMARY KEY,
    Nombre_Generico VARCHAR(150) NOT NULL,
    Concentracion   VARCHAR(50)  NOT NULL,  -- '500 mg', '10 mg/5 ml'
    ID_Forma        INT          NOT NULL REFERENCES Forma_Farmaceutica(ID_Forma),
    UNIQUE (Nombre_Generico, Concentracion, ID_Forma)
);

-- Lote de inventario — controla stock por lote/fecha de caducidad
CREATE TABLE Lote_Inventario (
    ID_Lote         SERIAL PRIMARY KEY,
    ID_Medicamento  INT         NOT NULL REFERENCES Medicamento(ID_Medicamento),
    Numero_Lote     VARCHAR(50) NOT NULL UNIQUE,
    Fecha_Caducidad DATE        NOT NULL,
    Cantidad_Stock  INT         NOT NULL DEFAULT 0 CHECK (Cantidad_Stock >= 0)
);

-- Índice para alertas de caducidad
CREATE INDEX idx_lote_caducidad ON Lote_Inventario(Fecha_Caducidad);

-- Receta ligada a una consulta 
CREATE TABLE Receta (
    ID_Receta              SERIAL PRIMARY KEY,
    ID_Consulta            INT  NOT NULL UNIQUE REFERENCES Consulta(ID_Consulta),
    Instrucciones_Generales TEXT,
    Fecha_Emision          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Detalle de receta: que medicamentos y cantidades se prescriben
CREATE TABLE Detalle_Receta (
    ID_Receta         INT         NOT NULL REFERENCES Receta(ID_Receta) ON DELETE CASCADE,
    ID_Medicamento    INT         NOT NULL REFERENCES Medicamento(ID_Medicamento),
    Cantidad_Prescrita INT        NOT NULL CHECK (Cantidad_Prescrita > 0),
    Frecuencia_Consumo VARCHAR(80),  -- 'cada 8 horas por 7 días'
    PRIMARY KEY (ID_Receta, ID_Medicamento)
);

-- Dispensacion: entrega fisica de medicamentos
-- ID_Medico_Autorizante -> (algunos medicamentos no requieren autorizacion)
CREATE TABLE Dispensacion (
    ID_Dispensacion      SERIAL PRIMARY KEY,
    ID_Receta            INT         NOT NULL REFERENCES Receta(ID_Receta),
    ID_Usuario           INT         NOT NULL REFERENCES Usuario(ID_Usuario),
    ID_Medico_Autorizante INT         REFERENCES Personal(ID_Personal),
    Fecha_Hora_Entrega   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    Observaciones        TEXT
);

-- Detalle de dispensacion -> de que lotes se tomo stock
CREATE TABLE Detalle_Dispensacion (
    ID_Dispensacion  INT NOT NULL REFERENCES Dispensacion(ID_Dispensacion) ON DELETE CASCADE,
    ID_Lote          INT NOT NULL REFERENCES Lote_Inventario(ID_Lote),
    Cantidad_Entregada INT NOT NULL CHECK (Cantidad_Entregada > 0),
    PRIMARY KEY (ID_Dispensacion, ID_Lote)
);