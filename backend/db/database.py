import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/roadalert")

client = AsyncIOMotorClient(MONGO_URI)
db = client.roadalert

complaints_collection = db.get_collection("complaints")
ai_results_collection = db.get_collection("ai_results")
admins_collection = db.get_collection("admins")
notifications_collection = db.get_collection("notifications")
