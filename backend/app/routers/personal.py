from fastapi import APIRouter, Depends
from asyncpg import Connection
from app.db.database import get_conn
from app.core.security import require_roles

router = APIRouter()


@router.get("/")
async def listar_personal(
    conn: Connection = Depends(get_conn),
    _: dict = Depends(require_roles("admin", "recepcionista")),
):
    rows = await conn.fetch(
        """
        SELECT
            p.id_personal,
            per.nombres, per.apellidos,
            per.documento_identidad,
            p.licencia_profesional,
            d.nombre_departamento
        FROM personal p
        JOIN persona per       ON p.id_persona       = per.id_persona
        JOIN departamento d    ON p.id_departamento  = d.id_departamento
        ORDER BY per.apellidos
        """
    )
    return [dict(r) for r in rows]