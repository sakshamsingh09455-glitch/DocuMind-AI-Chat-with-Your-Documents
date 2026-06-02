import json

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.session import get_db
from models.entities import Conversation, Document, DocumentChunk, Message, User
from rag.retriever import answer_from_sources, search_chunks
from services.auth import current_user


router = APIRouter(prefix="/chat", tags=["chat"])


class ChatPayload(BaseModel):
    question: str
    conversation_id: int | None = None
    document_ids: list[int] = []


def serialize_message(message: Message) -> dict:
    return {
        "id": message.id,
        "role": message.role,
        "content": message.content,
        "sources": json.loads(message.sources or "[]"),
        "confidence": message.confidence,
        "created_at": message.created_at.isoformat(),
    }


def serialize_conversation(conversation: Conversation) -> dict:
    return {
        "id": conversation.id,
        "title": conversation.title,
        "created_at": conversation.created_at.isoformat(),
        "messages": [serialize_message(message) for message in conversation.messages],
    }


@router.get("/conversations")
def conversations(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(Conversation).filter(Conversation.user_id == user.id).order_by(Conversation.created_at.desc()).all()
    return [serialize_conversation(row) for row in rows]


@router.post("/ask")
def ask(payload: ChatPayload, user: User = Depends(current_user), db: Session = Depends(get_db)):
    conversation = db.get(Conversation, payload.conversation_id) if payload.conversation_id else None
    if not conversation or conversation.user_id != user.id:
        conversation = Conversation(user_id=user.id, title=payload.question[:70])
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    db.add(Message(conversation_id=conversation.id, role="user", content=payload.question))

    documents_query = db.query(Document).filter(Document.user_id == user.id, Document.status == "completed")
    if payload.document_ids:
        documents_query = documents_query.filter(Document.id.in_(payload.document_ids))
    document_ids = [document.id for document in documents_query.all()]
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id.in_(document_ids)).all() if document_ids else []

    result = answer_from_sources(payload.question, search_chunks(payload.question, chunks))
    db.add(
        Message(
            conversation_id=conversation.id,
            role="assistant",
            content=result["answer"],
            sources=json.dumps(result["sources"]),
            confidence=result["confidence"],
        )
    )
    db.commit()
    db.refresh(conversation)
    return serialize_conversation(conversation)


@router.delete("/conversations/{conversation_id}")
def clear_conversation(conversation_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    conversation = db.get(Conversation, conversation_id)
    if conversation and conversation.user_id == user.id:
        db.delete(conversation)
        db.commit()
    return {"ok": True}
