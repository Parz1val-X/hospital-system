from pydantic import BaseModel
from datetime import date
from typing import Optional


class PersonaBase(BaseModel):
    documento_identidad: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    id_ciudad: int
    direccion_calle: Optional[str] = None


class PacienteCreate(BaseModel):
    persona: PersonaBase
    id_grupo_sanguineo: int
    telefonos: list[str] = []


class PacienteResponse(BaseModel):
    id_paciente: int
    id_persona: int
    documento_identidad: str
    nombres: str
    apellidos: str
    grupo_sanguineo: str