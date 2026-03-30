import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/roadalert")
client = AsyncIOMotorClient(MONGO_URI)
db = client.roadalert

async def delete_complaint():
    c_id = input("Enter the Complaint ID you want to permanently delete (e.g., RA-20260330-49E8): ").strip()
    
    if not c_id:
        print("No ID entered. Exiting.")
        return
        
    # Verify it exists
    comp = await db.complaints.find_one({"complaint_id": c_id})
    if not comp:
        print(f"\nError: Complaint '{c_id}' could not be found in the database!")
        return
        
    # 1. Delete the physical image file if it was uploaded locally to save storage
    img_url = comp.get("image_url", "")
    if img_url.startswith("/uploads"):
        # Convert endpoint path to local system path relative to backend root
        file_path = os.path.join(os.getcwd(), img_url.lstrip("/"))
        if os.path.exists(file_path):
            os.remove(file_path)
            print(f"\n[OK] Deleted locally hosted image file: {file_path}")
            
    # 2. Delete the MongoDB Document records
    res1 = await db.complaints.delete_one({"complaint_id": c_id})
    res2 = await db.ai_results.delete_one({"complaint_id": c_id})
    
    print(f"[OK] Erased {res1.deleted_count} core record from 'complaints' collection.")
    print(f"[OK] Erased {res2.deleted_count} AI log from 'ai_results' collection.")
    print("\nDeletion successful! You can now refresh your web dashboard and it will be gone.")

if __name__ == "__main__":
    asyncio.run(delete_complaint())
