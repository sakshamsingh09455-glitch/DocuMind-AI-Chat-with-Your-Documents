import math
import re
from collections import Counter

from models.entities import DocumentChunk


STOPWORDS = {
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "for",
    "from",
    "in",
    "is",
    "it",
    "of",
    "on",
    "or",
    "that",
    "the",
    "this",
    "to",
    "with",
}


def tokenize(text: str) -> list[str]:
    return [word for word in re.findall(r"[a-zA-Z0-9]+", text.lower()) if word not in STOPWORDS and len(word) > 2]


def cosine(left: Counter, right: Counter) -> float:
    common = set(left) & set(right)
    numerator = sum(left[token] * right[token] for token in common)
    left_norm = math.sqrt(sum(value * value for value in left.values()))
    right_norm = math.sqrt(sum(value * value for value in right.values()))
    if not left_norm or not right_norm:
        return 0.0
    return numerator / (left_norm * right_norm)


def search_chunks(question: str, chunks: list[DocumentChunk], top_k: int = 5) -> list[dict]:
    query_vector = Counter(tokenize(question))
    scored = []
    for chunk in chunks:
        score = cosine(query_vector, Counter(tokenize(chunk.chunk_text)))
        if score > 0:
            scored.append({"chunk": chunk, "score": score})
    scored.sort(key=lambda item: item["score"], reverse=True)
    return scored[:top_k]


def answer_from_sources(question: str, matches: list[dict]) -> dict:
    if not matches:
        return {
            "answer": "I could not find this information in the uploaded documents.",
            "sources": [],
            "confidence": 0.0,
        }

    best_sentences = []
    query_words = set(tokenize(question))
    for match in matches[:3]:
        chunk = match["chunk"]
        sentences = re.split(r"(?<=[.!?])\s+", chunk.chunk_text)
        ranked = sorted(
            sentences,
            key=lambda sentence: len(query_words & set(tokenize(sentence))),
            reverse=True,
        )
        sentence = (ranked[0] if ranked else chunk.chunk_text[:240]).strip()
        if sentence:
            best_sentences.append(sentence)

    confidence = round(min(0.98, sum(item["score"] for item in matches[:5]) / max(1, len(matches[:5])) * 2), 2)
    answer = " ".join(best_sentences)
    if confidence < 0.18:
        answer = "I could not confidently find this information in the uploaded documents. Closest matches: " + answer

    sources = []
    for match in matches:
        chunk = match["chunk"]
        sources.append(
            {
                "document_id": chunk.document.id,
                "document_name": chunk.document.file_name,
                "page_number": chunk.page_number,
                "snippet": chunk.chunk_text[:360],
                "score": round(match["score"], 3),
            }
        )

    return {"answer": answer, "sources": sources, "confidence": confidence}
