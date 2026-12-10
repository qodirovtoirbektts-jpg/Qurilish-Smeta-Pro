from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse
from app.schemas.material import CalculationRequest, CalculationResponse, MaterialBase
from app.services.calculator import DEFAULT_CATALOG, calculate_project_estimate

router = APIRouter()

@router.get("/materials", response_model=list[MaterialBase])
def get_materials_catalog():
    return DEFAULT_CATALOG

@router.post("/calculate", response_model=CalculationResponse)
def calculate_estimate(payload: CalculationRequest):
    try:
        result = calculate_project_estimate(payload.rooms, payload.global_waste_percentage, DEFAULT_CATALOG)
        result.project_name = payload.project_name
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/export/csv")
def export_estimate_csv(payload: CalculationRequest):
    result = calculate_project_estimate(payload.rooms, payload.global_waste_percentage, DEFAULT_CATALOG)
    
    csv_lines = ["Material Nomi,Kategoriyasi,Birlik,Sof miqdor,Zaxira bilan,Birlik narxi (UZS),Jami narx (UZS)"]
    for item in result.materials_breakdown:
        csv_lines.append(f'"{item.name}","{item.category}","{item.unit}",{item.base_quantity},{item.total_quantity},{item.unit_price},{item.total_price}')
    
    csv_lines.append(f"\nUmumiy Maydon:,{result.total_floor_area} m²")
    csv_lines.append(f"Umumiy Smeta:,{result.grand_total} UZS")
    csv_lines.append(f"AI/ML Tuzatilgan Smeta:,{result.ml_adjusted_total} UZS")

    csv_content = "\n".join(csv_lines)
    return PlainTextResponse(content=csv_content, media_type="text/csv", headers={
        "Content-Disposition": f"attachment; filename={payload.project_name.replace(' ', '_')}_smeta.csv"
    })
