from pydantic import BaseModel, field_validator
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

    @field_validator("codigo_cie10")
    @classmethod
    def normalizar_cie10(cls, v: str) -> str:
        return v.strip().upper()


class ConsultaCompleta(BaseModel):
    consulta: ConsultaCreate
    signos_vitales: list[SignoVitalItem] = []
    diagnosticos: list[DiagnosticoItem] = []