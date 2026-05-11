from pydantic import BaseModel
from datetime import datetime


class CitaCreate(BaseModel):
    id_paciente: int
    id_personal: int
    fecha_hora: datetime
    id_estado: int = 1  # 'programada' por defecto


class CitaResponse(BaseModel):
    id_cita: int
    id_paciente: int
    id_personal: int
    fecha_hora: datetime
    estado: str


class CitaUpdateEstado(BaseModel):
    id_estado: int