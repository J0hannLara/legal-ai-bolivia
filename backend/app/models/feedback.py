from sqlalchemy import Column, SmallInteger, Text, ForeignKey, CheckConstraint, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
from app.core.database import Base
import uuid

class Feedback(BaseModel):
    """Modelo de feedback de respuestas de IA"""
    __tablename__ = "feedback"
    
    # Campos específicos
    message_id = Column(UUID(as_uuid=True), ForeignKey("chat_messages.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    rating = Column(SmallInteger, nullable=False)
    comment = Column(Text, nullable=True)
    
    # Relaciones
    message = relationship("ChatMessage", back_populates="feedback")
    user = relationship("User", back_populates="feedbacks")
    
    # Constraints y check
    __table_args__ = (
        CheckConstraint('rating >= 1 AND rating <= 5', name='ck_feedback_rating_range'),
        Index("ix_feedback_message_user", "message_id", "user_id", unique=True),
    )
    
    def __repr__(self):
        return f"<Feedback(id={self.id}, message_id={self.message_id}, rating={self.rating})>"