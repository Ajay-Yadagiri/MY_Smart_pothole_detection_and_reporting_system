import cv2
import numpy as np
from ultralytics import YOLO
import tempfile
import os

# Initialize model
try:
    model = YOLO("yolov8n.pt")
except Exception as e:
    print(f"Failed to load YOLO model: {e}")
    model = None

def analyze_pothole(image_bytes: bytes) -> dict:
    if model is None:
        return {"severity": "Undetected", "damage_risk": "Unknown", "confidence": 0.0, "pothole_width_cm": 0, "pothole_height_cm": 0, "bbox": []}
    
    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as temp_file:
        temp_file.write(image_bytes)
        temp_path = temp_file.name

    try:
        results = model.predict(temp_path, conf=0.3)
        
        if len(results) == 0 or len(results[0].boxes) == 0:
            return {"severity": "Undetected", "damage_risk": "Unknown", "confidence": 0.0, "pothole_width_cm": 0, "pothole_height_cm": 0, "bbox": []}
        
        box = results[0].boxes[0]
        x1, y1, x2, y2 = box.xyxy[0].tolist()
        confidence = float(box.conf[0])
        
        width_cm = (x2 - x1) * 0.026
        height_cm = (y2 - y1) * 0.026
        area = width_cm * height_cm
        
        if area < 200:
            severity = "Low"
            damage_risk = "Low"
        elif 200 <= area < 800:
            severity = "Medium"
            damage_risk = "Low"
        elif 800 <= area < 2000:
            severity = "High"
            damage_risk = "High"
        else:
            severity = "Critical"
            damage_risk = "High"
        
        deterioration_prediction = "Likely to worsen in 2–4 weeks"
        
        return {
            "bbox": [x1, y1, x2, y2],
            "pothole_width_cm": round(width_cm, 2),
            "pothole_height_cm": round(height_cm, 2),
            "confidence": round(confidence, 2),
            "severity": severity,
            "damage_risk": damage_risk,
            "deterioration_prediction": deterioration_prediction
        }

    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
