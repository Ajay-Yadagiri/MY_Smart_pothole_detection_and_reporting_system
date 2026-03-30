from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class ComplaintResponse(BaseModel):
    complaint_id: str
    status: str
    submitted_at: datetime
    
class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class ComplaintUpdate(BaseModel):
    status: Optional[str] = None
    internal_notes: Optional[str] = None
    assigned_officer: Optional[str] = None
