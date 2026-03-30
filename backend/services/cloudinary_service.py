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

def upload_image(file_bytes: bytes, filename: str) -> str:
    if not os.getenv("CLOUDINARY_API_KEY"):
        return "https://res.cloudinary.com/demo/image/upload/v1512569482/pothole.jpg"
    try:
        response = cloudinary.uploader.upload(file_bytes, folder="roadalert")
        return response.get("secure_url")
    except Exception as e:
        print(f"Cloudinary upload failed: {e}")
        return "https://res.cloudinary.com/demo/image/upload/v1512569482/pothole.jpg"
