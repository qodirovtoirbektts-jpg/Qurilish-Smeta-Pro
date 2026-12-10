import os
import numpy as np
from sklearn.linear_model import LinearRegression
import joblib

def train_model():
    # Synthetic historical project dataset: [total_area, rooms_count] -> cost adjustment multiplier
    X = np.array([
        [45.0, 2],
        [75.0, 3],
        [120.0, 4],
        [200.0, 6],
        [60.0, 2],
        [90.0, 3],
        [150.0, 5]
    ])
    
    # Target: coefficient to adjust total estimate based on real construction overheads (e.g. 1.02 to 1.07)
    y = np.array([1.03, 1.04, 1.05, 1.07, 1.03, 1.04, 1.06])

    model = LinearRegression()
    model.fit(X, y)

    os.makedirs('ml/artifacts', exist_ok=True)
    model_path = 'ml/artifacts/cost_adjustment_model.joblib'
    joblib.dump(model, model_path)
    print(f"ML adjustment model successfully trained and saved to {model_path}")

if __name__ == "__main__":
    train_model()
