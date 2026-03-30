from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from routes.auth import router as auth_router
from routes.complaints import router as complaints_router
from routes.admin import router as admin_router
from db.database import client, MONGO_URI

app = FastAPI(title="RoadAlert AI API", description="Civic Tech Platform for Pothole Reporting")

# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev. Restrict in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(complaints_router)
app.include_router(admin_router)

from fastapi.staticfiles import StaticFiles
import os
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.on_event("startup")
async def startup_db_client():
    print(f"Connecting to MongoDB at {MONGO_URI}...")
    try:
        await client.admin.command('ping')
        print("Connected to MongoDB.")
    except Exception as e:
        print(f"Failed to connect to MongoDB: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.get("/")
def read_root():
    return {"message": "Welcome to RoadAlert AI API"}
