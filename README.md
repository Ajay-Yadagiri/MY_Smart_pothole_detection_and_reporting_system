# RoadAlert AI

A civic tech platform for citizens to report potholes, powered by AI (YOLOv8) to automate severity analysis, integrate Google Maps, and provide emergency road-management dashboard completely from scratch.

## Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB instance running locally (port 27017) or remote
- Cloudinary, Twilio, Google Maps APIs setup
- 
## Backend Setup

1. Create a Python virtual environment and activate it:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
3. Set up the `.env` file inside `backend/.env` copying from `.env.example`.
4. Start the backend:
   ```bash
   uvicorn main:app --reload
   ```
5. Create an initial master admin account (Backend must be running MongoDB):
   ```bash
   python create_admin.py admin "admin@example.com" "password123" "Global"
   ```

## Frontend Setup

1. Install Node.js dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Set up the `.env` file inside `frontend/.env` configuring:
   ```
   VITE_API_URL=http://localhost:8000
   VITE_GOOGLE_MAPS_API_KEY=your_key_here
   ```
3. Start the Vite React app:
   ```bash
   npm run dev
   ```

## Workflow Overview

1. Citizen spots pothole -> Takes photo -> Uploads form via `/report`
2. Backend receives image -> AI detects severity using ultralytics -> Uploads original image to Cloudinary
3. Admins receive automated email & SMS. Dashboard fetches new issues.
4. City Council Admin reviews AI severity scores, maps view and modifies status on Dashboard `/admin/dashboard`.
