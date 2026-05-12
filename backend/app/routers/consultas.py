from fastapi import APIRouter, Depends, HTTPException, status
import asyncpg
from asyncpg import Connection
from app.db.database import get_conn
from app.core.security import require_roles
from app.schemas.consultas import ConsultaCompleta

router = APIRouter()


@router.get("/cie10")
async def listar_cie10(
    conn: Connection = Depends(get_conn),
    _: dict = Depends(require_roles("admin", "medico")),
):
    """Lista todos los códigos CIE-10 disponibles en el catálogo."""
    rows = await conn.fetch(
        "SELECT codigo_cie10, descripcion_enfermedad FROM catalogo_cie10 ORDER BY codigo_cie10"
    )
    return [dict(r) for r in rows]


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def registrar_consulta(
    data: ConsultaCompleta,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin", "medico")),
):
    async with conn.transaction():
        uid = int(current_user["sub"])
        sid = int(current_user["session_id"])
        await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
        await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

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
            try:
                await conn.execute(
                    """
                    INSERT INTO diagnostico_consulta (id_consulta, codigo_cie10, observaciones_medicas)
                    VALUES ($1, $2, $3)
                    """,
                    id_consulta, dx.codigo_cie10, dx.observaciones_medicas,
                )
            except asyncpg.exceptions.ForeignKeyViolationError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"El código CIE-10 «{dx.codigo_cie10}» no existe en el catálogo.",
                ) from None

    return {"id_consulta": id_consulta, "mensaje": "Consulta registrada"}