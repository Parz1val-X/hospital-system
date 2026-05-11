from pydantic import BaseModel
from typing import Optional


class RecetaCreate(BaseModel):
    id_consulta: int
    instrucciones_generales: Optional[str] = None


class DetalleRecetaItem(BaseModel):
    id_medicamento: int
    cantidad_prescrita: int
    frecuencia_consumo: Optional[str] = None


class DetalleLoteItem(BaseModel):
    id_lote: int
    cantidad: int


class DispensacionCreate(BaseModel):
    id_receta: int
    id_medico_autorizante: Optional[int] = None
    observaciones: Optional[str] = None
    detalle: list[DetalleLoteItem]


class AlertaLoteResponse(BaseModel):
    id_lote: int
    numero_lote: str
    nombre_generico: str
    concentracion: str
    fecha_caducidad: str
    dias_restantes: int
    cantidad_stock: int