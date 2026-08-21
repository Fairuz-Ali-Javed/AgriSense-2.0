from fastapi import FastAPI
from pydantic import BaseModel
from tensorflow.keras.models import load_model
import joblib
import numpy as np

app = FastAPI(title="AgriSense AI Prediction Engine")

# Load trained artifacts
model = load_model("model.h5")
scaler = joblib.load("standard_scaler.pkl")
label_encoder = joblib.load("label_encoder.pkl")


class CropInput(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float


@app.get("/")
def home():
    return {
        "status": "SUCCESS",
        "message": "AI Prediction Engine Running"
    }


@app.post("/predict")
def predict(data: CropInput):

    features = np.array([[
        data.N,
        data.P,
        data.K,
        data.temperature,
        data.humidity,
        data.ph,
        data.rainfall
    ]])

    features = scaler.transform(features)

    probabilities = model.predict(features, verbose=0)[0]

    top4 = np.argsort(probabilities)[::-1][:4]

    recommendations = []

    for index in top4:
        recommendations.append({
            "crop": label_encoder.inverse_transform([index])[0],
            "confidence_pct": round(float(probabilities[index]) * 100, 2)
        })

    best_crop = recommendations[0]

    confidence = best_crop["confidence_pct"]

    # Example irrigation recommendation
    # if data.humidity < 45:
    #     irrigation = {
    #         "action": "Increase irrigation",
    #         "reason": "Low ambient humidity detected."
    #     }
    # elif data.humidity > 85:
    #     irrigation = {
    #         "action": "Reduce irrigation",
    #         "reason": "Humidity already high."    #Note: An AI Agent could be integrated for better answering.
    #     }
    # else:
    #     irrigation = {
    #         "action": "Maintain current irrigation",
    #         "reason": "Humidity within acceptable range."
    #     }

    # Example fertilizer recommendation
    # fertilizer = {
    #     "nitrogen": "Adequate" if data.N >= 50 else "Increase Nitrogen",
    #     "phosphorus": "Adequate" if data.P >= 40 else "Increase Phosphorus",    #... this too(AI Agent)
    #     "potassium": "Adequate" if data.K >= 40 else "Increase Potassium"
    # }

    # Simple disease risk estimation
    # if data.humidity > 85:
    #     disease_risk = "HIGH"
    # elif data.humidity > 70:
    #     disease_risk = "MEDIUM"
    # else:
    #     disease_risk = "LOW"

    return {
        "status": "SUCCESS",
        "prediction": {

            "model_version": "ANN-v1",

            "confidence_score_pct": confidence,

            "predicted_crop": best_crop["crop"],

            "top_recommendations": recommendations,

            "predicted_yield_tons_per_acre": None,

            # "disease_risk_level": disease_risk,

            # "irrigation": irrigation,

            # "fertilizer": fertilizer,

            "ai_recommendations": [
                f"Recommended crop: {best_crop['crop']}",
                f"Prediction confidence: {confidence}%",
                "Monitor soil moisture regularly.",
                "Continue periodic soil nutrient testing."
            ]
        }
    }