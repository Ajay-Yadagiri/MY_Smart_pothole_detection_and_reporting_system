import asyncio
import os
import sys

from db.database import admins_collection
from services.auth_service import get_password_hash

async def create_admin(name, email, password, zone="All"):
    existing = await admins_collection.find_one({"email": email})
    if existing:
        print(f"Admin with email {email} already exists.")
        return
        
    hashed = get_password_hash(password)
    admin_doc = {
        "name": name,
        "email": email,
        "hashed_password": hashed,
        "jurisdiction_zone": zone
    }
    await admins_collection.insert_one(admin_doc)
    print(f"Admin {name} ({email}) created successfully.")

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python create_admin.py <name> <email> <password> [zone]")
        sys.exit(1)
        
    name = sys.argv[1]
    email = sys.argv[2]
    password = sys.argv[3]
    zone = sys.argv[4] if len(sys.argv) > 4 else "All"
    
    asyncio.run(create_admin(name, email, password, zone))
