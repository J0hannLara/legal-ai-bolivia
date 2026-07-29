# app/schemas/chat.py
from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from app.models.chat import SessionStatus, MessageRole

class ChatSessionBase(BaseModel):
    title: Optional[str] = None

class ChatSessionCreate(ChatSessionBase):
    user_id: UUID

class ChatSessionUpdate(BaseModel):
    title: Optional[str] = None
    status: Optional[SessionStatus] = None

class ChatSessionResponse(ChatSessionBase):
    id: UUID
    user_id: UUID
    status: SessionStatus
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class ChatMessageBase(BaseModel):
    content: str
    role: MessageRole

class ChatMessageCreate(ChatMessageBase):
    session_id: UUID
    model_name: Optional[str] = None

class ChatMessageResponse(ChatMessageBase):
    id: UUID
    session_id: UUID
    model_name: Optional[str]
    tokens_input: Optional[int]
    tokens_output: Optional[int]
    response_time_ms: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[UUID] = None
    model_name: Optional[str] = None

class ChatResponse(BaseModel):
    session_id: UUID
    message_id: UUID
    response: str
    model_name: str
    tokens_input: int
    tokens_output: int
    response_time_ms: int