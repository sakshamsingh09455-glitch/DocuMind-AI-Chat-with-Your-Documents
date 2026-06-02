from pydantic import BaseModel, EmailStr
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.session import get_db
from models.entities import User
from services.auth import create_token, current_user, hash_password, verify_password


router = APIRouter(prefix="/auth", tags=["auth"])


class AuthPayload(BaseModel):
    name: str | None = None
    email: EmailStr
    password: str


def serialize_user(user: User) -> dict:
    return {"id": user.id, "name": user.name, "email": user.email, "is_admin": user.is_admin}


@router.post("/signup")
def signup(payload: AuthPayload, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    is_first_user = db.query(User).count() == 0
    user = User(
        name=payload.name or payload.email.split("@")[0],
        email=payload.email,
        password_hash=hash_password(payload.password),
        is_admin=is_first_user,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"token": create_token(user), "user": serialize_user(user)}


@router.post("/login")
def login(payload: AuthPayload, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid login")
    return {"token": create_token(user), "user": serialize_user(user)}


@router.get("/me")
def me(user: User = Depends(current_user)):
    return serialize_user(user)
