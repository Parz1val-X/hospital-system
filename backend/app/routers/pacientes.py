# backend/app/routers/pacientes.py
from fastapi import APIRouter, Depends, HTTPException, status
from asyncpg import Connection

from app.db.database import get_conn
from app.core.security import get_current_user, require_roles
from app.schemas.pacientes import PacienteCreate, PacienteResponse

router = APIRouter()


@router.get("/", response_model=list[PacienteResponse])
async def listar_pacientes(
    conn: Connection = Depends(get_conn),
    _: dict = Depends(require_roles("admin", "medico", "enfermero", "recepcionista")),
):
    rows = await conn.fetch(
        """
        SELECT
            p.id_paciente,
            p.id_persona,
            per.documento_identidad,
            per.nombres,
            per.apellidos,
            gs.descripcion AS grupo_sanguineo
        FROM paciente p
        JOIN persona per         ON p.id_persona          = per.id_persona
        JOIN grupo_sanguineo gs  ON p.id_grupo_sanguineo  = gs.id_grupo_sanguineo
        ORDER BY per.apellidos, per.nombres
        """
    )
    return [dict(r) for r in rows]


@router.get("/{id_paciente}", response_model=PacienteResponse)
async def obtener_paciente(
    id_paciente: int,
    conn: Connection = Depends(get_conn),
    _: dict = Depends(require_roles("admin", "medico", "enfermero", "recepcionista")),
):
    row = await conn.fetchrow(
        """
        SELECT
            p.id_paciente,
            p.id_persona,
            per.documento_identidad,
            per.nombres,
            per.apellidos,
            gs.descripcion AS grupo_sanguineo
        FROM paciente p
        JOIN persona per         ON p.id_persona          = per.id_persona
        JOIN grupo_sanguineo gs  ON p.id_grupo_sanguineo  = gs.id_grupo_sanguineo
        WHERE p.id_paciente = $1
        """,
        id_paciente,
    )
    if not row:
        raise HTTPException(status_code=404, detail="Paciente no encontrado")
    return dict(row)


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def crear_paciente(
    data: PacienteCreate,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin", "recepcionista")),
):
    async with conn.transaction():
        # Contexto para triggers de auditoría
        uid = int(current_user["sub"])
        sid = int(current_user["session_id"])
        await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
        await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

        # Insertar Persona
        id_persona = await conn.fetchval(
            """
            INSERT INTO persona
                (documento_identidad, nombres, apellidos, fecha_nacimiento, id_ciudad, direccion_calle)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id_persona
            """,
            data.persona.documento_identidad,
            data.persona.nombres,
            data.persona.apellidos,
            data.persona.fecha_nacimiento,
            data.persona.id_ciudad,
            data.persona.direccion_calle,
        )

        # Teléfonos (multivaluado)
        for tel in data.telefonos:
            await conn.execute(
                "INSERT INTO telefono_persona (id_persona, numero_telefono) VALUES ($1, $2)",
                id_persona, tel,
            )

        # Insertar Paciente
        id_paciente = await conn.fetchval(
            "INSERT INTO paciente (id_persona, id_grupo_sanguineo) VALUES ($1, $2) RETURNING id_paciente",
            id_persona, data.id_grupo_sanguineo,
        )

    return {"id_paciente": id_paciente, "mensaje": "Paciente creado exitosamente"}