from fastapi import APIRouter, Depends, HTTPException
from routes.auth import get_current_admin
from db.database import complaints_collection, ai_results_collection
from models.schemas import ComplaintUpdate

router = APIRouter(prefix="/api/admin", tags=["Admin"])

def serialize_mongo_doc(doc):
    if not doc: return None
    doc["_id"] = str(doc["_id"])
    return doc

@router.get("/stats")
async def get_stats(admin=Depends(get_current_admin)):
    total = await complaints_collection.count_documents({})
    pending = await complaints_collection.count_documents({"status": "Pending"})
    in_progress = await complaints_collection.count_documents({"status": "In Progress"})
    resolved = await complaints_collection.count_documents({"status": "Resolved"})
    return {"total": total, "pending": pending, "in_progress": in_progress, "resolved": resolved}

@router.get("/complaints")
async def get_complaints(status: str = "All", severity: str = "All", admin=Depends(get_current_admin)):
    query = {}
    if status and status != "All":
        query["status"] = status
    
    cursor = complaints_collection.find(query).sort("submitted_at", -1)
    complaints = await cursor.to_list(length=100)
    
    results = []
    for c in complaints:
        c = serialize_mongo_doc(c)
        ai_res = await ai_results_collection.find_one({"complaint_id": c["complaint_id"]})
        ai_res = serialize_mongo_doc(ai_res)
        
        # filter by severity
        if severity and severity != "All" and ai_res and ai_res.get("severity") != severity:
            continue
            
        c["ai_results"] = ai_res
        results.append(c)
        
    return results

@router.get("/complaints/{complaint_id}")
async def get_complaint(complaint_id: str, admin=Depends(get_current_admin)):
    c = await complaints_collection.find_one({"complaint_id": complaint_id})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    c = serialize_mongo_doc(c)
    ai_res = await ai_results_collection.find_one({"complaint_id": complaint_id})
    c["ai_results"] = serialize_mongo_doc(ai_res)
    return c

@router.patch("/complaints/{complaint_id}")
async def update_complaint(complaint_id: str, update_data: ComplaintUpdate, admin=Depends(get_current_admin)):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    if not update_dict:
        return {"status": "success", "message": "No fields to update"}
        
    result = await complaints_collection.update_one(
        {"complaint_id": complaint_id},
        {"$set": update_dict}
    )
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return {"status": "success"}
