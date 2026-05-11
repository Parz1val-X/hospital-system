from pydantic import BaseModel
from typing import Optional


class ConsultaCreate(BaseModel):
    id_cita: int
    sintomas_subjetivos: Optional[str] = None


class SignoVitalItem(BaseModel):
    id_tipo: int
    valor: float


class DiagnosticoItem(BaseModel):
    codigo_cie10: str
    observaciones_medicas: Optional[str] = None


class ConsultaCompleta(BaseModel):
    consulta: ConsultaCreate
    signos_vitales: list[SignoVitalItem] = []
    diagnosticos: list[DiagnosticoItem] = []