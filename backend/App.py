from fastapi import FastAPI
from pydantic import BaseModel
import joblib
from fastapi.middleware.cors import CORSMiddleware
# Load the ML model
import os
model = joblib.load(os.path.join(os.path.dirname(__file__), "car_price_model.pkl"))

# Create FastAPI app
app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Only for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Input schema
class CarFeatures(BaseModel):
    year: int
    mileage: float
    engine_size: float

# Root endpoint (test if server is working)
@app.get("/")
def root():
    return {"message": "Backend is running successfully 🚀"}

# Prediction endpoint
@app.post("/predict")
def predict_price(features: CarFeatures):
    data = [[features.year, features.mileage, features.engine_size]]
    prediction = model.predict(data)[0]
    return {"predicted_price": round(prediction, 2)}
