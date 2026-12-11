from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID

# --- Auth Schemas ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = "Developer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: UUID
    email: str
    full_name: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# --- API Key Schemas ---
class APIKeyCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=50)
    rate_limit_rpm: int = Field(default=10, ge=1, le=5000)

class APIKeyResponse(BaseModel):
    id: UUID
    name: str
    key_prefix: str
    rate_limit_rpm: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class APIKeyCreatedResponse(APIKeyResponse):
    raw_key: str  # Sirf creation ke time ek baar dikhega!

# --- AI Gateway Schemas (OpenAI Compatible) ---
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatCompletionRequest(BaseModel):
    model: str = "nexus-gpt-4o-mini"
    messages: List[ChatMessage]
    max_tokens: Optional[int] = 256