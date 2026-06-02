import re
from pathlib import Path
from typing import Iterable

from docx import Document as DocxDocument
from pypdf import PdfReader


def clean_text(text: str) -> str:
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def extract_text(path: Path, file_type: str) -> list[tuple[int, str]]:
    suffix = file_type.lower().lstrip(".")
    if suffix == "pdf":
        reader = PdfReader(str(path))
        pages = []
        for index, page in enumerate(reader.pages, start=1):
            pages.append((index, clean_text(page.extract_text() or "")))
        return pages
    if suffix == "docx":
        doc = DocxDocument(str(path))
        text = "\n".join(paragraph.text for paragraph in doc.paragraphs)
        return [(1, clean_text(text))]
    if suffix == "txt":
        return [(1, clean_text(path.read_text(errors="ignore")))]
    raise ValueError("Unsupported file type")


def chunk_pages(pages: Iterable[tuple[int, str]], chunk_size: int = 1000, overlap: int = 160) -> list[dict]:
    chunks: list[dict] = []
    index = 0
    for page_number, text in pages:
        cursor = 0
        while cursor < len(text):
            chunk = text[cursor : cursor + chunk_size].strip()
            if chunk:
                chunks.append({"page_number": page_number, "chunk_index": index, "chunk_text": chunk})
                index += 1
            cursor += max(1, chunk_size - overlap)
    return chunks


def summarize_text(text: str, mode: str = "short") -> str:
    sentences = re.split(r"(?<=[.!?])\s+", clean_text(text))
    sentences = [sentence for sentence in sentences if len(sentence) > 35]
    limit = {"short": 3, "detailed": 7, "bullet": 5, "executive": 4}.get(mode, 3)
    selected = sentences[:limit]
    if not selected:
        return "No readable text was found in this document."
    if mode == "bullet":
        return "\n".join(f"- {sentence}" for sentence in selected)
    return " ".join(selected)


def generate_faq(text: str) -> list[dict[str, str]]:
    summary = summarize_text(text, "detailed")
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", summary) if s.strip()]
    return [
        {"question": f"What does the document say about item {idx}?", "answer": sentence}
        for idx, sentence in enumerate(sentences[:6], start=1)
    ]


def generate_quiz(text: str) -> list[dict[str, object]]:
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", clean_text(text)) if len(s.strip()) > 60]
    quiz = []
    for idx, sentence in enumerate(sentences[:5], start=1):
        quiz.append(
            {
                "question": f"Which statement is supported by the document? ({idx})",
                "options": [sentence[:180], "The document does not mention this topic.", "The opposite conclusion is stated."],
                "answer": sentence[:180],
            }
        )
    return quiz
