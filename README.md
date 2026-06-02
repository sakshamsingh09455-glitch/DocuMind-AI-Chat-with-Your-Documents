# DocuMind AI

DocuMind AI is a multi-document knowledge-base chatbot built from the roadmap in `DocuMind AI — Chat with Your Documents (Roadmap).pdf`.

It includes a Next.js frontend and FastAPI backend for uploading PDF/DOCX/TXT files, extracting text, chunking documents, asking source-grounded questions, viewing conversation history, and checking dashboard/admin analytics.

## Tech Stack

- Frontend: Next.js, React, Tailwind CSS, lucide-react
- Backend: FastAPI, SQLAlchemy, SQLite for local development
- Retrieval: local TF-IDF style semantic search fallback with citation snippets
- Document parsing: PyPDF, python-docx, plain text

## Project Structure

```text
frontend/     Next.js app
backend/      FastAPI app, routes, models, services, RAG utilities
uploads/      Local uploaded files
vector_db/    Reserved for ChromaDB or production vector stores
```

## Run Locally

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Default Flow

1. Create an account on `/login`.
2. Upload PDF, DOCX, or TXT files on `/upload`.
3. Ask questions across all or selected documents on `/chat`.
4. Review documents and analytics on `/dashboard` and `/admin`.

## Environment Variables

Frontend:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Backend:

```bash
DOCUMIND_SECRET=replace-me
DATABASE_URL=sqlite:///./documind.db
UPLOAD_DIR=../uploads
```

## Roadmap Extensions

The app is structured so the local retriever can be replaced with ChromaDB/Pinecone and the answer generator can be connected to OpenAI or another LLM. The current implementation remains fully runnable offline for demos and portfolio review.
