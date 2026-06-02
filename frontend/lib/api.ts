export type User = { id: number; name: string; email: string; is_admin: boolean };
export type Source = { document_id: number; document_name: string; page_number: number; snippet: string; score: number };
export type Message = { id: number; role: "user" | "assistant" | "system"; content: string; sources: Source[]; confidence: number; created_at: string };
export type Conversation = { id: number; title: string; created_at: string; messages: Message[] };
export type DocumentItem = {
  id: number;
  file_name: string;
  file_type: string;
  status: string;
  tags: string[];
  folder: string;
  summary: string;
  created_at: string;
  chunk_count: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function getToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("documind-token") || "";
}

export function setSession(token: string, user: User) {
  localStorage.setItem("documind-token", token);
  localStorage.setItem("documind-user", JSON.stringify(user));
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("documind-user");
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  localStorage.removeItem("documind-token");
  localStorage.removeItem("documind-user");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }
  return response.json();
}
