from fastapi import APIRouter, Depends, HTTPException, status, Request
from asyncpg import Connection

from app.db.database import get_conn
from app.schemas.auth import LoginRequest, TokenResponse
from app.core.security import verify_password, create_access_token, get_current_user

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
async def login(
    data: LoginRequest,
    request: Request,
    conn: Connection = Depends(get_conn),
):
    # 1. Buscar usuario por email con sus roles
    row = await conn.fetchrow(
        """
        SELECT
            u.id_usuario,
            u.password_hash,
            u.activo,
            COALESCE(
                ARRAY_AGG(r.nombre_rol) FILTER (WHERE r.nombre_rol IS NOT NULL),
                '{}'
            ) AS roles
        FROM usuario u
        LEFT JOIN usuario_rol ur ON u.id_usuario = ur.id_usuario
        LEFT JOIN rol r          ON ur.id_rol     = r.id_rol
        WHERE u.email = $1
        GROUP BY u.id_usuario
        """,
        data.email,
    )

    if not row:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail="Credenciales incorrectas")

    if not row["activo"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="Usuario desactivado")

    if not verify_password(data.password, row["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail="Credenciales incorrectas")

    # EJECUCIÓN DE LA FUNCIÓN DE LIMPIEZA DE SESIONES
    await conn.execute("SELECT fn_cerrar_sesiones_expiradas(8);")

    # 2. Registrar sesión en BD
    ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")

    sesion_id = await conn.fetchval(
        """
        INSERT INTO sesion_usuario (id_usuario, ip_origen, user_agent)
        VALUES ($1, $2::inet, $3)
        RETURNING id_sesion
        """,
        row["id_usuario"], ip, user_agent,
    )

    # 3. Generar JWT con sub, roles y session_id
    token = create_access_token({
        "sub": str(row["id_usuario"]),
        "roles": list(row["roles"]),
        "session_id": sesion_id,
    })

    return TokenResponse(
        access_token=token,
        usuario_id=row["id_usuario"],
        roles=list(row["roles"]),
    )
@router.post("/logout", status_code=204)
async def logout(
    current_user: dict = Depends(get_current_user),
    conn: Connection = Depends(get_conn),
):
    """Cierra la sesión activa del usuario."""
    session_id = current_user.get("session_id")
    if session_id:
        await conn.execute(
            """
            UPDATE sesion_usuario
            SET estado = 'cerrada', fecha_fin = NOW()
            WHERE id_sesion = $1
            """,
            session_id,
        )
    return None