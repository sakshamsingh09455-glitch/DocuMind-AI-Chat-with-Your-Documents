from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from database.session import get_db
from models.entities import Conversation, Document, Message, User
from services.auth import current_user


router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats")
def stats(user: User = Depends(current_user), db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_documents = db.query(Document).count()
    total_chats = db.query(Conversation).count()
    failed_uploads = db.query(Document).filter(Document.status == "failed").count()
    messages = db.query(Message).filter(Message.role == "user").count()
    documents_per_day = (
        db.query(func.date(Document.created_at), func.count(Document.id))
        .group_by(func.date(Document.created_at))
        .order_by(func.date(Document.created_at))
        .all()
    )
    most_used = (
        db.query(Document.file_name, func.count(Message.id))
        .join(User, User.id == Document.user_id)
        .join(Conversation, Conversation.user_id == User.id)
        .join(Message, Message.conversation_id == Conversation.id)
        .group_by(Document.file_name)
        .limit(5)
        .all()
    )
    return {
        "total_users": total_users,
        "total_documents": total_documents,
        "total_chats": total_chats,
        "failed_uploads": failed_uploads,
        "questions_asked": messages,
        "documents_uploaded_per_day": [{"date": row[0], "count": row[1]} for row in documents_per_day],
        "most_used_documents": [{"name": row[0], "count": row[1]} for row in most_used],
    }
