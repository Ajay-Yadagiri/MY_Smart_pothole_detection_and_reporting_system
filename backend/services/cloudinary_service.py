import os
import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET")
)

import uuid

def upload_image(file_bytes: bytes, filename: str) -> str:
    if not os.getenv("CLOUDINARY_API_KEY"):
        # Save locally if no Cloudinary keys
        os.makedirs("uploads", exist_ok=True)
        unique_name = f"{uuid.uuid4()}_{filename}"
        local_path = os.path.join("uploads", unique_name)
        with open(local_path, "wb") as f:
            f.write(file_bytes)
        return f"/uploads/{unique_name}"
        
    try:
        response = cloudinary.uploader.upload(file_bytes, folder="roadalert")
        return response.get("secure_url")
    except Exception as e:
        print(f"Cloudinary upload failed: {e}")
        # Save locally on failure
        os.makedirs("uploads", exist_ok=True)
        unique_name = f"{uuid.uuid4()}_{filename}"
        local_path = os.path.join("uploads", unique_name)
        with open(local_path, "wb") as f:
            f.write(file_bytes)
        return f"/uploads/{unique_name}"
