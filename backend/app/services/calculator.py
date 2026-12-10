from typing import List, Dict, Any
from app.schemas.material import RoomInput, MaterialBase, MaterialBreakdownItem, CalculationResponse

DEFAULT_CATALOG = [
    {
        "id": "mat_brick_pishiq",
        "name": "Pishiq g'isht (1-nav)",
        "category": "devor",
        "unit": "dona",
        "default_price": 2200.0,
        "consumption_norm": 51.0,
        "waste_percentage": 7.0,
        "description": "Standart qizil pishiq g'isht (250x120x65 mm)"
    },
    {
        "id": "mat_gazoblok",
        "name": "Gazoblok / Penoblok",
        "category": "devor",
        "unit": "dona",
        "default_price": 16000.0,
        "consumption_norm": 8.3,
        "waste_percentage": 5.0,
        "description": "Yengil va issiq saqlovchi devor bloki"
    },
    {
        "id": "mat_cement",
        "name": "Sement M-400 (50 kg)",
        "category": "umumiy",
        "unit": "qop",
        "default_price": 85000.0,
        "consumption_norm": 0.15,
        "waste_percentage": 5.0,
        "description": "Qorishma va stiyajka uchun"
    },
    {
        "id": "mat_qum",
        "name": "Qurilish qumi",
        "category": "umumiy",
        "unit": "m3",
        "default_price": 120000.0,
        "consumption_norm": 0.25,
        "waste_percentage": 10.0,
        "description": "Toza daryo qumi"
    },
    {
        "id": "mat_plaster_gips",
        "name": "Gipsli suvoq (30kg)",
        "category": "pardoz",
        "unit": "qop",
        "default_price": 72000.0,
        "consumption_norm": 0.35,
        "waste_percentage": 5.0,
        "description": "Devor va shiftlarni tekislash"
    },
    {
        "id": "mat_shpatlyovka",
        "name": "Finishe shpatlyovka (25kg)",
        "category": "pardoz",
        "unit": "qop",
        "default_price": 95000.0,
        "consumption_norm": 0.05,
        "waste_percentage": 5.0,
        "description": "Bo'yash oldidan tayyorlash"
    },
    {
        "id": "mat_laminat",
        "name": "Laminat (33-klass)",
        "category": "pol",
        "unit": "m2",
        "default_price": 95000.0,
        "consumption_norm": 1.0,
        "waste_percentage": 7.0,
        "description": "Pol qoplamasi"
    },
    {
        "id": "mat_kafel",
        "name": "Kafel / Metlax",
        "category": "pol",
        "unit": "m2",
        "default_price": 115000.0,
        "consumption_norm": 1.0,
        "waste_percentage": 10.0,
        "description": "Nam xonalar uchun kafel"
    },
    {
        "id": "mat_gipsokarton",
        "name": "Gipsokarton listi",
        "category": "shift",
        "unit": "dona",
        "default_price": 55000.0,
        "consumption_norm": 0.35,
        "waste_percentage": 8.0,
        "description": "Shift uchun GKL"
    }
]

def calculate_project_estimate(rooms: List[RoomInput], global_waste: float, catalog: List[Dict[str, Any]] = DEFAULT_CATALOG) -> CalculationResponse:
    total_floor_area = 0.0
    total_wall_area = 0.0
    total_ceiling_area = 0.0
    total_volume = 0.0

    material_quantities: Dict[str, float] = {}

    for room in rooms:
        floor_area = room.length * room.width
        perimeter = 2 * (room.length + room.width)
        gross_wall_area = perimeter * room.height
        
        doors_area = room.doors_count * room.door_width * room.door_height
        windows_area = room.windows_count * room.window_width * room.window_height
        net_wall_area = max(0.0, gross_wall_area - doors_area - windows_area)
        ceiling_area = floor_area
        volume = floor_area * room.height

        total_floor_area += floor_area
        total_wall_area += net_wall_area
        total_ceiling_area += ceiling_area
        total_volume += volume

        works = room.selected_works

        // Plaster
        if works.get("plaster", True):
            material_quantities["mat_plaster_gips"] = material_quantities.get("mat_plaster_gips", 0.0) + (net_wall_area * 0.35)

        // Finishing / Wallpaper
        if works.get("finishing", True):
            material_quantities["mat_shpatlyovka"] = material_quantities.get("mat_shpatlyovka", 0.0) + (net_wall_area * 0.05)

        // Flooring
        if works.get("flooring", True):
            floor_type = works.get("floor_type", "mat_laminat")
            material_quantities[floor_type] = material_quantities.get(floor_type, 0.0) + floor_area

        // Ceiling
        if works.get("ceiling", True):
            ceiling_type = works.get("ceiling_type", "mat_gipsokarton")
            if ceiling_type == "mat_gipsokarton":
                material_quantities["mat_gipsokarton"] = material_quantities.get("mat_gipsokarton", 0.0) + (ceiling_area * 0.35)

    catalog_map = {m["id"]: m for m in catalog}
    grand_total = 0.0
    breakdown: List[MaterialBreakdownItem] = []

    for mat_id, base_qty in material_quantities.items():
        mat_info = catalog_map.get(mat_id, {
            "name": mat_id,
            "category": "umumiy",
            "unit": "dona",
            "default_price": 50000.0,
            "waste_percentage": global_waste
        })

        waste_pct = mat_info.get("waste_percentage", global_waste)
        waste_qty = base_qty * (waste_pct / 100.0)
        total_qty = round(base_qty + waste_qty, 2)
        unit_price = mat_info.get("default_price", 50000.0)
        total_price = round(total_qty * unit_price, 2)

        grand_total += total_price

        breakdown.append(MaterialBreakdownItem(
            material_id=mat_id,
            name=mat_info["name"],
            category=mat_info["category"],
            unit=mat_info["unit"],
            base_quantity=round(base_qty, 2),
            waste_quantity=round(waste_qty, 2),
            total_quantity=total_qty,
            unit_price=unit_price,
            total_price=total_price
        ))

    // ML adjustment factor (simulated correction based on historical projects)
    ml_adjusted_total = round(grand_total * 1.04, 2)

    return CalculationResponse(
        project_name="Qurilish Smeta Pro",
        total_floor_area=round(total_floor_area, 2),
        total_wall_area=round(total_wall_area, 2),
        total_ceiling_area=round(total_ceiling_area, 2),
        total_volume=round(total_volume, 2),
        materials_breakdown=breakdown,
        grand_total=round(grand_total, 2),
        ml_adjusted_total=ml_adjusted_total
    )
