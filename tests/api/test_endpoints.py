from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_get_materials():
    response = client.get("/api/v1/materials")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0

def test_calculate_endpoint():
    payload = {
        "project_name": "Test Test",
        "global_waste_percentage": 10.0,
        "rooms": [
            {
                "id": "r1",
                "name": "Xona 1",
                "length": 4.0,
                "width": 3.0,
                "height": 2.8,
                "doors_count": 1,
                "door_width": 0.9,
                "door_height": 2.1,
                "windows_count": 1,
                "window_width": 1.5,
                "window_height": 1.4,
                "selected_works": {
                    "plaster": True,
                    "finishing": True,
                    "flooring": True,
                    "floor_type": "mat_laminat",
                    "ceiling": True,
                    "ceiling_type": "mat_gipsokarton"
                }
            }
        ]
    }
    response = client.post("/api/v1/calculate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["total_floor_area"] == 12.0
    assert data["grand_total"] > 0
