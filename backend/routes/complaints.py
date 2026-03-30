import uuid
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from db.database import complaints_collection, ai_results_collection
from models.schemas import ComplaintResponse
from ai.pothole_detector import analyze_pothole
from services.cloudinary_service import upload_image
from services.notification_service import send_notifications

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])

@router.post("/submit", response_model=ComplaintResponse)
async def submit_complaint(
    background_tasks: BackgroundTasks,
    image: UploadFile = File(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    description: str = Form(default="")
):
    try:
        complaint_id = f"RA-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:4].upper()}"
        
        # Check for duplicates (within ~20m)
        # Using status "Pending" or "In Progress"
        duplicate = await complaints_collection.find_one({
            "status": {"$in": ["Pending", "In Progress"]},
            "latitude": {"$gte": latitude - 0.0002, "$lte": latitude + 0.0002},
            "longitude": {"$gte": longitude - 0.0002, "$lte": longitude + 0.0002}
        })
        if duplicate:
            raise HTTPException(
                status_code=409, 
                detail="A pothole at this location has already been reported. Our team is already looking into it."
            )

        file_bytes = await image.read()
        
        # AI Analysis
        ai_result = analyze_pothole(file_bytes)
        
        # Cloudinary Upload
        image_url = upload_image(file_bytes, image.filename)
        
        # Save to DB
        complaint_doc = {
            "complaint_id": complaint_id,
            "image_url": image_url,
            "latitude": latitude,
            "longitude": longitude,
            "description": description,
            "submitted_at": datetime.utcnow(),
            "status": "Pending",
            "assigned_officer": "",
            "internal_notes": ""
        }
        await complaints_collection.insert_one(complaint_doc)
        
        ai_doc = {
            "complaint_id": complaint_id,
            **ai_result
        }
        await ai_results_collection.insert_one(ai_doc)
        
        # Background notification to not block response
        background_tasks.add_task(send_notifications, complaint_doc, ai_doc)
        
        return ComplaintResponse(
            complaint_id=complaint_id,
            status="Pending",
            submitted_at=complaint_doc["submitted_at"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status/{complaint_id}")
async def get_status(complaint_id: str):
    c = await complaints_collection.find_one({"complaint_id": complaint_id})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    ai_res = await ai_results_collection.find_one({"complaint_id": complaint_id})
    severity = ai_res.get("severity", "Unknown") if ai_res else "Unknown"
    
    return {
        "complaint_id": c["complaint_id"],
        "status": c["status"],
        "submitted_at": c["submitted_at"],
        "severity": severity
    }
