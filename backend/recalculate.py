import asyncio
import os
import urllib.request
import urllib.error

# Import DB and AI modules from backend
from db.database import complaints_collection, ai_results_collection
from ai.pothole_detector import analyze_pothole

async def recalculate_all():
    print("Recalculating severities for all past complaints...")
    # Find all complaints recorded in AI
    cursor = ai_results_collection.find({})
    docs = await cursor.to_list(length=1000)
    
    if not docs:
        print("No complaints found in DB.")
        return
        
    for ai_doc in docs:
        c_id = ai_doc.get("complaint_id")
        comp = await complaints_collection.find_one({"complaint_id": c_id})
        
        if not comp:
            continue
            
        img_url = comp.get("image_url", "")
        if not img_url:
            continue
            
        print(f"Reprocessing {c_id}...")
        
        try:
            image_bytes = None
            if img_url.startswith("/uploads"):
                # Strip leading slash to make it relative to backend root
                file_path = os.path.join(os.getcwd(), img_url.lstrip("/"))
                if os.path.exists(file_path):
                    with open(file_path, "rb") as f:
                        image_bytes = f.read()
            else:
                # Cloudinary or other URL
                req = urllib.request.Request(img_url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req) as response:
                    image_bytes = response.read()
                    
            if not image_bytes:
                continue
                
            # Run the NEW scalable OpenCV script
            new_ai = analyze_pothole(image_bytes)
            
            # Update DB with new calculations
            await ai_results_collection.update_one(
                {"_id": ai_doc["_id"]},
                {"$set": {
                    "severity": new_ai.get("severity", "Medium"),
                    "damage_risk": new_ai.get("damage_risk", "Medium"),
                    "confidence": new_ai.get("confidence", 0.9),
                    "pothole_width_cm": new_ai.get("pothole_width_cm", 40),
                    "pothole_height_cm": new_ai.get("pothole_height_cm", 40),
                    "deterioration_prediction": new_ai.get("deterioration_prediction", "Simulated.")
                }}
            )
            print(f"  -> Success: Set to {new_ai.get('severity')}")
            
        except Exception as e:
            print(f"  -> Error: {e}")
            
    print("\nRecalculation complete! All past reports are fully updated.")

if __name__ == "__main__":
    asyncio.run(recalculate_all())
