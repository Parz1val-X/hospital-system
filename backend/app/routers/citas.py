# backend/app/routers/citas.py
from fastapi import APIRouter, Depends, HTTPException, status
from asyncpg import Connection, exceptions as pg_exc

from app.db.database import get_conn
from app.core.security import require_roles
from app.schemas.citas import CitaCreate, CitaResponse, CitaUpdateEstado

router = APIRouter()


@router.get("/", response_model=list[CitaResponse])
async def listar_citas(
    conn: Connection = Depends(get_conn),
    _: dict = Depends(require_roles("admin", "medico", "recepcionista")),
):
    rows = await conn.fetch(
        """
        SELECT c.id_cita, c.id_paciente, c.id_personal,
               c.fecha_hora, ec.descripcion AS estado
        FROM cita c
        JOIN estado_cita ec ON c.id_estado = ec.id_estado
        ORDER BY c.fecha_hora DESC
        LIMIT 200
        """
    )
    return [dict(r) for r in rows]


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def crear_cita(
    data: CitaCreate,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin", "recepcionista", "medico")),
):
    try:
        async with conn.transaction():
            uid = int(current_user["sub"])
            sid = int(current_user["session_id"])
            await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
            await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

            id_cita = await conn.fetchval(
                """
                INSERT INTO cita (id_paciente, id_personal, fecha_hora, id_estado)
                VALUES ($1, $2, $3, $4)
                RETURNING id_cita
                """,
                data.id_paciente, data.id_personal,
                data.fecha_hora, data.id_estado,
            )
        return {"id_cita": id_cita, "mensaje": "Cita creada exitosamente"}

    except pg_exc.RaiseError as e:
        # Captura el RAISE EXCEPTION del trigger de solapamiento
        raise HTTPException(status_code=409, detail=str(e))
    except pg_exc.UniqueViolationError:
        raise HTTPException(status_code=409, detail="El médico ya tiene una cita en ese horario")
    except pg_exc.ForeignKeyViolationError as e:
        raise HTTPException(status_code=400, detail="Paciente o médico no encontrado en la base de datos")


@router.patch("/{id_cita}/estado", response_model=dict)
async def actualizar_estado_cita(
    id_cita: int,
    data: CitaUpdateEstado,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin", "recepcionista", "medico")),
):
    async with conn.transaction():
        uid = int(current_user["sub"])
        sid = int(current_user["session_id"])
        await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
        await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

        result = await conn.execute(
            "UPDATE cita SET id_estado = $1 WHERE id_cita = $2",
            data.id_estado, id_cita,
        )
    if result == "UPDATE 0":
        raise HTTPException(status_code=404, detail="Cita no encontrada")
    return {"mensaje": "Estado actualizado"}