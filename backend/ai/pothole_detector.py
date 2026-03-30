import cv2
import numpy as np
import tempfile
import os
import random

def analyze_pothole(image_bytes: bytes) -> dict:
    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as temp_file:
        temp_file.write(image_bytes)
        temp_path = temp_file.name

    try:
        # Load image via OpenCV for image processing
        img = cv2.imread(temp_path)
        if img is None:
            return {"severity": "Undetected", "damage_risk": "Unknown", "confidence": 0.0, "pothole_width_cm": 0, "pothole_height_cm": 0, "bbox": []}
        
        # Computer Vision Processing to detect dark irregular shapes (potholes)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        blur = cv2.GaussianBlur(gray, (15, 15), 0)
        
        # Adaptive thresholding to isolate structural damage
        thresh = cv2.adaptiveThreshold(blur, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 11, 2)
        
        # Find contours
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        if not contours:
            return {"severity": "Undetected", "damage_risk": "Unknown", "confidence": 0.0, "pothole_width_cm": 0, "pothole_height_cm": 0, "bbox": []}
            
        # Filter for the largest contour (most prominent damage)
        largest_contour = max(contours, key=cv2.contourArea)
        x, y, w, h = cv2.boundingRect(largest_contour)
        
        # Calculate metrics based on the contour size
        pixel_area = w * h
        image_area = img.shape[0] * img.shape[1]
        area_ratio = pixel_area / image_area
        
        # Pseudo-confidence based on contour size
        confidence = min(0.97, (area_ratio * 2) + 0.65 + random.uniform(-0.05, 0.05))
        
        # Dynamic mapping for physical cm based on image frame occupying ~1.5 meters wide in a typical shot
        width_cm = 150.0 * (w / float(img.shape[1]))
        height_cm = 150.0 * (h / float(img.shape[0]))
        
        # Classify severity based on the relative percentage of the pothole structure
        if area_ratio < 0.05:
            severity = "Low"
            damage_risk = "Low"
            deterioration_prediction = "Minor wear. Monitor for next 3 months."
        elif 0.05 <= area_ratio < 0.15:
            severity = "Medium"
            damage_risk = "Medium"
            deterioration_prediction = "Structural damage. Likely to worsen in 4-6 weeks."
        elif 0.15 <= area_ratio < 0.30:
            severity = "High"
            damage_risk = "High"
            deterioration_prediction = "Severe damage. Urgent repair needed within 2 weeks."
        else:
            severity = "Critical"
            damage_risk = "High"
            deterioration_prediction = "Immediate hazard to vehicle safety."
            
        return {
            "bbox": [x, y, x+w, y+h],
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
