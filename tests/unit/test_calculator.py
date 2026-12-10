import pytest
from app.schemas.material import RoomInput
from app.services.calculator import calculate_project_estimate, DEFAULT_CATALOG

def test_calculator_basic():
    room = RoomInput(
        id="r1",
        name="Mehmonxona",
        length=5.0,
        width=4.0,
        height=3.0,
        doors_count=1,
        door_width=0.9,
        door_height=2.1,
        windows_count=1,
        window_width=1.5,
        window_height=1.4,
        selected_works={
            "plaster": True,
            "finishing": True,
            "flooring": True,
            "floor_type": "mat_laminat",
            "ceiling": True,
            "ceiling_type": "mat_gipsokarton"
        }
    )

    result = calculate_project_estimate([room], global_waste_percentage=10.0, catalog=DEFAULT_CATALOG)

    assert result.total_floor_area == 20.0
    assert result.total_ceiling_area == 20.0
    assert result.total_volume == 60.0
    assert result.grand_total > 0
    assert len(result.materials_breakdown) > 0
