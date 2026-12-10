import os
import joblib
import numpy as np

def predict_cost_adjustment(total_area: float, rooms_count: int) -> float:
    model_path = 'ml/artifacts/cost_adjustment_model.joblib'
    if not os.path.exists(model_path):
        // Fallback default multiplier if artifact not found
        return 1.04

    model = joblib.load(model_path)
    X_new = np.array([[total_area, rooms_count]])
    prediction = model.predict(X_new)[0]
    return float(np.clip(prediction, 1.01, 1.15))

if __name__ == "__main__":
    coeff = predict_cost_adjustment(85.5, 3)
    print(f"Predicted cost adjustment coefficient: {coeff:.4f}")
