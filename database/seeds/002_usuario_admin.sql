-- Crea el usuario administrador inicial del sistema

-- 1. Persona base del admin
INSERT INTO Persona (Documento_Identidad, Nombres, Apellidos, Fecha_Nacimiento, ID_Ciudad)
VALUES ('ADMIN001', 'Administrador', 'Sistema', '1990-01-01',
        (SELECT ID_Ciudad FROM Ciudad WHERE Nombre_Ciudad = 'La Paz'));

-- 2. Usuario con hash bcrypt del password 'Admin@1234'
--   ojito (en produccion este hash lo genera el backend con passlib)
INSERT INTO Usuario (ID_Persona, Email, Password_Hash)
VALUES (
    (SELECT ID_Persona FROM Persona WHERE Documento_Identidad = 'ADMIN001'),
    'admin@hospital.bo',
    -- Hash bcrypt de 'Admin@1234' — generado con: python -c "from passlib.hash import bcrypt; print(bcrypt.hash('Admin@1234'))"
    '$2b$12$LQv3c1yqBwkB.aT5/0P.XOl5G8CK5LkERHgPXBT0.RQb1Lf3C6ZdG'
);

-- 3. Asignar rol admin
INSERT INTO Usuario_Rol (ID_Usuario, ID_Rol)
VALUES (
    (SELECT ID_Usuario FROM Usuario WHERE Email = 'admin@hospital.bo'),
    (SELECT ID_Rol FROM Rol WHERE Nombre_Rol = 'admin')
);