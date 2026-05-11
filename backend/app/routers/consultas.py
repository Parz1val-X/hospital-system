from fastapi import APIRouter, Depends, HTTPException, status
from asyncpg import Connection
from app.db.database import get_conn
from app.core.security import require_roles
from app.schemas.consultas import ConsultaCompleta

router = APIRouter()


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def registrar_consulta(
    data: ConsultaCompleta,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin", "medico")),
):
    async with conn.transaction():
        await conn.execute("SET LOCAL app.current_user_id = $1", int(current_user["sub"]))
        await conn.execute("SET LOCAL app.current_session_id = $1", current_user["session_id"])

        # 1. Crear consulta
        id_consulta = await conn.fetchval(
            "INSERT INTO consulta (id_cita, sintomas_subjetivos) VALUES ($1, $2) RETURNING id_consulta",
            data.consulta.id_cita, data.consulta.sintomas_subjetivos,
        )

        # 2. Signos vitales
        for sv in data.signos_vitales:
            await conn.execute(
                "INSERT INTO signo_vital (id_consulta, id_tipo, valor) VALUES ($1, $2, $3)",
                id_consulta, sv.id_tipo, sv.valor,
            )

        # 3. Diagnósticos CIE-10
        for dx in data.diagnosticos:
            await conn.execute(
                """
                INSERT INTO diagnostico_consulta (id_consulta, codigo_cie10, observaciones_medicas)
                VALUES ($1, $2, $3)
                """,
                id_consulta, dx.codigo_cie10, dx.observaciones_medicas,
            )

    return {"id_consulta": id_consulta, "mensaje": "Consulta registrada"}