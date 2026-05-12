import json
from fastapi import APIRouter, Depends, HTTPException
from asyncpg import Connection, exceptions as pg_exc

from app.db.database import get_conn
from app.core.security import require_roles
from app.schemas.farmacia import (
    DispensacionCreate, AlertaLoteResponse, RecetaCreate, DetalleRecetaItem
)

router = APIRouter()


@router.get("/alertas-caducidad", response_model=list[AlertaLoteResponse])
async def alertas_caducidad(
    dias: int = 30,
    conn: Connection = Depends(get_conn),
    _: dict = Depends(require_roles("admin", "farmaceutico")),
):
    """Lotes que caducan en los próximos N días."""
    rows = await conn.fetch(
        "SELECT * FROM fn_alertas_caducidad($1)", dias
    )
    return [
        {**dict(r), "fecha_caducidad": str(r["fecha_caducidad"])}
        for r in rows
    ]


@router.post("/recetas", response_model=dict, status_code=201)
async def crear_receta(
    data: RecetaCreate,
    detalle: list[DetalleRecetaItem],
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin", "medico")),
):
    async with conn.transaction():
        uid = int(current_user["sub"])
        sid = int(current_user["session_id"])
        await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
        await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

        id_receta = await conn.fetchval(
            """
            INSERT INTO receta (id_consulta, instrucciones_generales)
            VALUES ($1, $2) RETURNING id_receta
            """,
            data.id_consulta, data.instrucciones_generales,
        )
        for item in detalle:
            await conn.execute(
                """
                INSERT INTO detalle_receta (id_receta, id_medicamento, cantidad_prescrita, frecuencia_consumo)
                VALUES ($1, $2, $3, $4)
                """,
                id_receta, item.id_medicamento,
                item.cantidad_prescrita, item.frecuencia_consumo,
            )
    return {"id_receta": id_receta, "mensaje": "Receta creada"}


@router.post("/dispensaciones", response_model=dict, status_code=201)
async def registrar_dispensacion(
    data: DispensacionCreate,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin", "farmaceutico")),
):
    """
    Llama fn_registrar_dispensacion() en PL/pgSQL.
    La función valida stock, descuenta y registra en una sola transacción.
    """
    detalle_json = json.dumps([
        {"id_lote": item.id_lote, "cantidad": item.cantidad}
        for item in data.detalle
    ])
    try:
        async with conn.transaction():
            uid = int(current_user["sub"])
            sid = int(current_user["session_id"])
            await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
            await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

            id_dispensacion = await conn.fetchval(
                """
                SELECT fn_registrar_dispensacion($1, $2, $3, $4, $5::jsonb)
                """,
                data.id_receta,
                int(current_user["sub"]),
                data.id_medico_autorizante,
                data.observaciones,
                detalle_json,
            )
        return {"id_dispensacion": id_dispensacion, "mensaje": "Dispensación registrada"}

    except pg_exc.RaiseError as e:
        # Stock insuficiente u otro error de la función PL/pgSQL
        raise HTTPException(status_code=400, detail=str(e))