import os
from ml.inference.predict_adjustment import predict_cost_adjustment
from ml.training.train_adjustment_model import train_model

def test_ml_pipeline():
    # Train model if artifacts don't exist
    if not os.path.exists('ml/artifacts/cost_adjustment_model.joblib'):
        train_model()

    coef = predict_cost_adjustment(80.0, 3)
    assert isinstance(coef, float)
    assert 1.0 <= coef <= 1.2
