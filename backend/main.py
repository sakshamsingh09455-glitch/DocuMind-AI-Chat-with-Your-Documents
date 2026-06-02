from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.session import Base, engine
from routes import admin, auth, chat, documents


Base.metadata.create_all(bind=engine)

app = FastAPI(title="DocuMind AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(admin.router)


@app.get("/")
def health():
    return {"name": "DocuMind AI", "status": "ready"}
