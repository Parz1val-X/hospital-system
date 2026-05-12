-- Grupos sanguíneos
INSERT INTO Grupo_Sanguineo (Descripcion) VALUES
    ('A+'), ('A-'), ('B+'), ('B-'),
    ('AB+'), ('AB-'), ('O+'), ('O-');

-- Estados de cita
INSERT INTO Estado_Cita (Descripcion) VALUES
    ('programada'), ('completada'), ('cancelada'), ('no_asistio');

-- Formas farmaceuticas
INSERT INTO Forma_Farmaceutica (Descripcion) VALUES
    ('tableta'), ('cápsula'), ('jarabe'), ('inyectable'),
    ('crema'), ('gotas'), ('supositorio'), ('parche');

-- Tipos de signos vitales
INSERT INTO Tipo_Signo_Vital (Nombre, Unidad) VALUES
    ('Presión arterial sistólica', 'mmHg'),
    ('Presión arterial diastólica', 'mmHg'),
    ('Frecuencia cardíaca', 'bpm'),
    ('Temperatura corporal', '°C'),
    ('Saturación de oxígeno', '%'),
    ('Frecuencia respiratoria', 'rpm'),
    ('Peso', 'kg'),
    ('Talla', 'cm');

-- Pais y ciudad base (Bolivia)
INSERT INTO Pais (Nombre_Pais) VALUES ('Bolivia');
INSERT INTO Ciudad (Nombre_Ciudad, ID_Pais) VALUES
    ('La Paz', 1), ('El Alto', 1), ('Cochabamba', 1),
    ('Santa Cruz', 1), ('Oruro', 1), ('Potosí', 1);

-- Departamentos del hospital
INSERT INTO Departamento (Nombre_Departamento) VALUES
    ('Medicina General'), ('Pediatría'), ('Cardiología'),
    ('Neurología'), ('Farmacia'), ('Administración'), ('Urgencias');

-- Roles del sistema
INSERT INTO Rol (Nombre_Rol) VALUES
    ('admin'), ('medico'), ('enfermero'),
    ('farmaceutico'), ('recepcionista'), ('auditor');

-- Algunos permisos base
INSERT INTO Permiso (Nombre_Permiso) VALUES
    ('pacientes.ver'), ('pacientes.crear'), ('pacientes.editar'),
    ('citas.ver'), ('citas.crear'), ('citas.cancelar'),
    ('consultas.ver'), ('consultas.crear'),
    ('recetas.ver'), ('recetas.crear'),
    ('dispensacion.ver'), ('dispensacion.crear'),
    ('inventario.ver'), ('inventario.editar'),
    ('auditoria.ver'), ('usuarios.gestionar');

-- Asignar todos los permisos al rol admin
INSERT INTO Rol_Permiso (ID_Rol, ID_Permiso)
SELECT
    (SELECT ID_Rol FROM Rol WHERE Nombre_Rol = 'admin'),
    ID_Permiso
FROM Permiso;

-- Catálogo CIE-10 mínimo (consultas referencian por FK; códigos en MAYÚSCULAS)
INSERT INTO Catalogo_CIE10 (Codigo_CIE10, Descripcion_Enfermedad) VALUES
    ('J00', 'Rinofaringitis aguda [resfriado común]'),
    ('J06', 'Infección aguda de las vías respiratorias superiores de sitios múltiples y no especificados'),
    ('I10', 'Hipertensión esencial [primaria]'),
    ('E11', 'Diabetes mellitus tipo 2'),
    ('R50', 'Fiebre de otro origen y de origen desconocido'),
    ('K29', 'Gastritis y duodenitis'),
    ('M54', 'Dorsalgia')
ON CONFLICT (codigo_cie10) DO NOTHING;