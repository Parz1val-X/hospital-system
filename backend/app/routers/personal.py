# backend/app/routers/personal.py
from fastapi import APIRouter, Depends, HTTPException, status
from asyncpg import Connection
from pydantic import BaseModel
from datetime import date
from typing import Optional

from app.db.database import get_conn
from app.core.security import require_roles

router = APIRouter()


class PersonaBase(BaseModel):
    documento_identidad: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    id_ciudad: int = 1
    direccion_calle: Optional[str] = None


class PersonalCompletoCreate(BaseModel):
    persona: PersonaBase
    id_departamento: int
    licencia_profesional: str
    fecha_contratacion: Optional[date] = None


class PersonalCreate(BaseModel):
    id_persona: int
    id_departamento: int
    licencia_profesional: str
    fecha_contratacion: Optional[date] = None


@router.get("/")
async def listar_personal(
    conn: Connection = Depends(get_conn),
    _: dict = Depends(require_roles("admin", "recepcionista", "medico")),
):
    rows = await conn.fetch(
        """
        SELECT
            p.id_personal,
            per.nombres,
            per.apellidos,
            per.documento_identidad,
            p.licencia_profesional,
            p.fecha_contratacion,
            d.nombre_departamento
        FROM personal p
        JOIN persona per      ON p.id_persona      = per.id_persona
        JOIN departamento d   ON p.id_departamento = d.id_departamento
        ORDER BY per.apellidos, per.nombres
        """
    )
    return [dict(r) for r in rows]


@router.post("/completo", status_code=status.HTTP_201_CREATED)
async def crear_personal_completo(
    data: PersonalCompletoCreate,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin")),
):
    """
    Crea Persona + Personal en una sola transacción.
    NO crea registro en Paciente.
    """
    async with conn.transaction():
        uid = int(current_user["sub"])
        sid = int(current_user["session_id"])
        await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
        await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

        # 1. Insertar Persona
        try:
            id_persona = await conn.fetchval(
                """
                INSERT INTO persona
                    (documento_identidad, nombres, apellidos,
                     fecha_nacimiento, id_ciudad, direccion_calle)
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
        except Exception as e:
            if "unique" in str(e).lower():
                raise HTTPException(
                    status_code=409,
                    detail="Ya existe una persona con ese documento de identidad",
                )
            raise

        # 2. Insertar Personal (sin crear Paciente)
        try:
            id_personal = await conn.fetchval(
                """
                INSERT INTO personal
                    (id_persona, id_departamento, licencia_profesional, fecha_contratacion)
                VALUES ($1, $2, $3, $4)
                RETURNING id_personal
                """,
                id_persona,
                data.id_departamento,
                data.licencia_profesional,
                data.fecha_contratacion or date.today(),
            )
        except Exception as e:
            if "unique" in str(e).lower():
                raise HTTPException(
                    status_code=409,
                    detail="La licencia profesional ya está registrada",
                )
            raise

    return {
        "id_personal": id_personal,
        "id_persona": id_persona,
        "mensaje": "Personal registrado exitosamente",
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
async def crear_personal(
    data: PersonalCreate,
    conn: Connection = Depends(get_conn),
    current_user: dict = Depends(require_roles("admin")),
):
    # Verificar que la persona existe
    persona = await conn.fetchrow(
        "SELECT id_persona FROM persona WHERE id_persona = $1",
        data.id_persona,
    )
    if not persona:
        raise HTTPException(status_code=404, detail="Persona no encontrada")

    async with conn.transaction():
        uid = int(current_user["sub"])
        sid = int(current_user["session_id"])
        await conn.execute(f"SET LOCAL app.current_user_id = '{uid}'")
        await conn.execute(f"SET LOCAL app.current_session_id = '{sid}'")

        try:
            id_personal = await conn.fetchval(
                """
                INSERT INTO personal
                    (id_persona, id_departamento, licencia_profesional, fecha_contratacion)
                VALUES ($1, $2, $3, $4)
                RETURNING id_personal
                """,
                data.id_persona,
                data.id_departamento,
                data.licencia_profesional,
                data.fecha_contratacion,
            )
        except Exception as e:
            if "unique" in str(e).lower():
                raise HTTPException(
                    status_code=409,
                    detail="Esa persona ya está registrada como personal o la licencia ya existe",
                )
            raise

    return {"id_personal": id_personal, "mensaje": "Personal registrado exitosamente"}