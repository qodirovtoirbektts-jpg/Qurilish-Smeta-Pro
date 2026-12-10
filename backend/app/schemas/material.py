from pydantic import BaseModel, Field
from typing import List, Optional

class MaterialBase(BaseModel):
    id: str
    name: str
    category: str
    unit: str
    default_price: float
    consumption_norm: float
    waste_percentage: float
    description: Optional[str] = None

class RoomInput(BaseModel):
    id: str
    name: str
    length: float = Field(..., gt=0, description="Uzunlik (m)")
    width: float = Field(..., gt=0, description="Kenglik (m)")
    height: float = Field(..., gt=0, description="Balandlik (m)")
    doors_count: int = Field(0, ge=0)
    door_width: float = Field(0.9, gt=0)
    door_height: float = Field(2.1, gt=0)
    windows_count: int = Field(0, ge=0)
    window_width: float = Field(1.5, gt=0)
    window_height: float = Field(1.4, gt=0)
    selected_works: dict

class CalculationRequest(BaseModel):
    project_name: str = "Standart Loyiha"
    rooms: List[RoomInput]
    global_waste_percentage: float = Field(10.0, ge=0, le=50)

class MaterialBreakdownItem(BaseModel):
    material_id: str
    name: str
    category: str
    unit: str
    base_quantity: float
    waste_quantity: float
    total_quantity: float
    unit_price: float
    total_price: float

class CalculationResponse(BaseModel):
    project_name: str
    total_floor_area: float
    total_wall_area: float
    total_ceiling_area: float
    total_volume: float
    materials_breakdown: List[MaterialBreakdownItem]
    grand_total: float
    ml_adjusted_total: Optional[float] = None
