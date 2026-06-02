import os
import shutil
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from database.session import get_db
from models.entities import Document, DocumentChunk, User
from services.auth import current_user
from services.document_processor import chunk_pages, extract_text, generate_faq, generate_quiz, summarize_text


router = APIRouter(prefix="/documents", tags=["documents"])
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "../uploads"))
SUPPORTED = {"pdf", "docx", "txt"}


def serialize_document(document: Document) -> dict:
    return {
        "id": document.id,
        "file_name": document.file_name,
        "file_type": document.file_type,
        "status": document.status,
        "tags": [tag for tag in document.tags.split(",") if tag],
        "folder": document.folder,
        "summary": document.summary,
        "created_at": document.created_at.isoformat(),
        "chunk_count": len(document.chunks),
    }


@router.get("")
def list_documents(user: User = Depends(current_user), db: Session = Depends(get_db)):
    documents = db.query(Document).filter(Document.user_id == user.id).order_by(Document.created_at.desc()).all()
    return [serialize_document(document) for document in documents]


@router.post("/upload")
def upload_document(
    file: UploadFile = File(...),
    tags: str = Form(default=""),
    folder: str = Form(default="General"),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    file_type = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if file_type not in SUPPORTED:
        raise HTTPException(status_code=400, detail="Supported files: PDF, DOCX, TXT")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    safe_name = f"user-{user.id}-{file.filename}"
    path = UPLOAD_DIR / safe_name
    with path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    document = Document(
        user_id=user.id,
        file_name=file.filename,
        file_type=file_type,
        file_url=str(path),
        status="processing",
        tags=tags,
        folder=folder or "General",
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    try:
        pages = extract_text(path, file_type)
        raw_text = "\n\n".join(text for _, text in pages)
        chunks = chunk_pages(pages)
        document.raw_text = raw_text
        document.summary = summarize_text(raw_text, "short")
        document.status = "completed" if chunks else "failed"
        for chunk in chunks:
            db.add(DocumentChunk(document_id=document.id, **chunk))
        db.commit()
        db.refresh(document)
    except Exception as exc:
        document.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Could not process document: {exc}") from exc

    return serialize_document(document)


@router.get("/{document_id}")
def get_document(document_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    document = db.get(Document, document_id)
    if not document or document.user_id != user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    return serialize_document(document) | {"raw_text": document.raw_text[:5000]}


@router.get("/{document_id}/summary")
def summarize(document_id: int, mode: str = "short", user: User = Depends(current_user), db: Session = Depends(get_db)):
    document = db.get(Document, document_id)
    if not document or document.user_id != user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"summary": summarize_text(document.raw_text, mode)}


@router.get("/{document_id}/faq")
def faq(document_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    document = db.get(Document, document_id)
    if not document or document.user_id != user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"faq": generate_faq(document.raw_text)}


@router.get("/{document_id}/quiz")
def quiz(document_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    document = db.get(Document, document_id)
    if not document or document.user_id != user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"quiz": generate_quiz(document.raw_text)}
