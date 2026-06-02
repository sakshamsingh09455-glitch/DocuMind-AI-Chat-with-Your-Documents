"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Bot, Clipboard, Eraser, RefreshCw, Send, UserRound } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api, Conversation, DocumentItem, Message } from "@/lib/api";

export default function ChatPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState<Conversation | null>(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    refresh();
    api<DocumentItem[]>("/documents").then((docs) => {
      setDocuments(docs);
      setSelected(docs.map((doc) => doc.id));
    });
  }, []);

  async function refresh() {
    const rows = await api<Conversation[]>("/chat/conversations").catch(() => []);
    setConversations(rows);
    setActive((current) => rows.find((row) => row.id === current?.id) || rows[0] || null);
  }

  async function ask(event?: FormEvent, override?: string) {
    event?.preventDefault();
    const prompt = (override || question).trim();
    if (!prompt) return;
    setLoading(true);
    setQuestion("");
    try {
      const conversation = await api<Conversation>("/chat/ask", {
        method: "POST",
        body: JSON.stringify({ question: prompt, conversation_id: active?.id, document_ids: selected })
      });
      setActive(conversation);
      await refresh();
    } finally {
      setLoading(false);
    }
  }

  async function clearChat() {
    if (!active) return;
    await api(`/chat/conversations/${active.id}`, { method: "DELETE" });
    setActive(null);
    await refresh();
  }

  const lastUserPrompt = useMemo(() => [...(active?.messages || [])].reverse().find((message) => message.role === "user")?.content || "", [active]);

  return (
    <AppShell>
      <section className="grid h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-[#181c24]/70 lg:block">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-lg font-semibold">Chat</h1>
            <button title="Clear chat" aria-label="Clear chat" onClick={clearChat} className="grid h-9 w-9 place-items-center rounded-md border border-black/10 dark:border-white/10">
              <Eraser className="h-4 w-4" />
            </button>
          </div>
          <div className="mb-5">
            <p className="mb-2 text-xs font-semibold uppercase text-black/50 dark:text-white/50">Documents</p>
            <div className="max-h-56 space-y-2 overflow-auto pr-1 scrollbar-thin">
              {documents.map((document) => (
                <label key={document.id} className="flex items-start gap-2 rounded-md border border-black/10 p-2 text-sm dark:border-white/10">
                  <input
                    type="checkbox"
                    checked={selected.includes(document.id)}
                    onChange={(event) =>
                      setSelected((value) => (event.target.checked ? [...value, document.id] : value.filter((id) => id !== document.id)))
                    }
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{document.file_name}</span>
                    <span className="text-xs text-black/50 dark:text-white/50">{document.chunk_count} chunks</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
          <p className="mb-2 text-xs font-semibold uppercase text-black/50 dark:text-white/50">History</p>
          <div className="space-y-2 overflow-auto pr-1 scrollbar-thin">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => setActive(conversation)}
                className={`w-full truncate rounded-md px-3 py-2 text-left text-sm ${
                  active?.id === conversation.id ? "bg-pine text-white" : "border border-black/10 dark:border-white/10"
                }`}
              >
                {conversation.title}
              </button>
            ))}
          </div>
        </aside>
        <main className="flex min-h-0 flex-col">
          <div className="border-b border-black/10 px-5 py-4 dark:border-white/10">
            <h2 className="text-xl font-semibold">Ask across your knowledge base</h2>
            <p className="text-sm text-black/55 dark:text-white/55">Answers include page references, source snippets, and confidence scores.</p>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-auto px-5 py-5 scrollbar-thin">
            {(active?.messages || []).map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {!active?.messages.length && (
              <div className="grid h-full place-items-center text-center">
                <div>
                  <Bot className="mx-auto mb-3 h-10 w-10 text-pine" />
                  <p className="font-medium">Upload documents, select them, and ask a question.</p>
                  <p className="text-sm text-black/50 dark:text-white/50">Try comparing two files or asking for risks, summaries, or policy details.</p>
                </div>
              </div>
            )}
            {loading && <p className="text-sm text-black/50 dark:text-white/50">DocuMind is reading the best matching chunks...</p>}
          </div>
          <form onSubmit={ask} className="border-t border-black/10 bg-white/80 p-4 dark:border-white/10 dark:bg-[#181c24]/80">
            <div className="flex gap-2">
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                rows={2}
                className="min-h-12 flex-1 resize-none rounded-md border border-black/10 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-transparent"
                placeholder="Ask about selected documents..."
              />
              <button disabled={loading} className="grid w-12 place-items-center rounded-md bg-pine text-white disabled:opacity-60" title="Send" aria-label="Send">
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex gap-2">
              <button type="button" disabled={!lastUserPrompt || loading} onClick={() => ask(undefined, lastUserPrompt)} className="flex items-center gap-2 rounded-md border border-black/10 px-3 py-2 text-xs disabled:opacity-50 dark:border-white/10">
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button type="button" onClick={clearChat} className="flex items-center gap-2 rounded-md border border-black/10 px-3 py-2 text-xs dark:border-white/10">
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </form>
        </main>
      </section>
    </AppShell>
  );
}

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <article className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-pine text-white"><Bot className="h-4 w-4" /></div>}
      <div className={`max-w-3xl rounded-md px-4 py-3 text-sm ${isUser ? "bg-ink text-white dark:bg-white dark:text-ink" : "border border-black/10 bg-white dark:border-white/10 dark:bg-[#181c24]"}`}>
        <p className="whitespace-pre-wrap leading-6">{message.content}</p>
        {!isUser && (
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between gap-3 text-xs text-black/50 dark:text-white/50">
              <span>Confidence: {Math.round((message.confidence || 0) * 100)}%</span>
              <button title="Copy answer" aria-label="Copy answer" onClick={() => navigator.clipboard.writeText(message.content)} className="grid h-8 w-8 place-items-center rounded-md border border-black/10 dark:border-white/10">
                <Clipboard className="h-3.5 w-3.5" />
              </button>
            </div>
            {message.sources?.map((source, index) => (
              <div key={`${source.document_id}-${index}`} className="rounded-md bg-black/[0.03] p-3 dark:bg-white/[0.06]">
                <p className="mb-1 text-xs font-semibold">{source.document_name} · page {source.page_number} · score {source.score}</p>
                <p className="text-xs leading-5 text-black/60 dark:text-white/60">{source.snippet}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      {isUser && <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-coral text-white"><UserRound className="h-4 w-4" /></div>}
    </article>
  );
}
