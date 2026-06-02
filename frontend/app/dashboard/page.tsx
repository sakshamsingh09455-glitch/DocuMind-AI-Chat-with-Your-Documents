"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, MessageSquareText, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Stat } from "@/components/Stats";
import { api, DocumentItem } from "@/lib/api";

export default function DashboardPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);

  useEffect(() => {
    api<DocumentItem[]>("/documents").then(setDocuments).catch(() => {});
  }, []);

  const chunks = documents.reduce((sum, document) => sum + document.chunk_count, 0);

  return (
    <AppShell>
      <section className="mx-auto max-w-6xl px-5 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="text-sm text-black/55 dark:text-white/55">Uploaded documents, processing status, and retrieval readiness.</p>
          </div>
          <Link href="/upload" className="flex items-center gap-2 rounded-md bg-pine px-4 py-2 text-sm font-medium text-white">
            <UploadCloud className="h-4 w-4" />
            Upload
          </Link>
        </div>
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <Stat icon={FileText} label="Documents" value={documents.length} />
          <Stat icon={MessageSquareText} label="Searchable chunks" value={chunks} tone="gold" />
          <Stat icon={UploadCloud} label="Completed uploads" value={documents.filter((item) => item.status === "completed").length} tone="coral" />
        </div>
        <div className="overflow-hidden rounded-md border border-black/10 bg-white shadow-panel dark:border-white/10 dark:bg-[#181c24]">
          <div className="grid grid-cols-[1.4fr_.7fr_.7fr_.6fr] gap-3 border-b border-black/10 px-4 py-3 text-xs font-semibold uppercase text-black/50 dark:border-white/10 dark:text-white/50">
            <span>Name</span>
            <span>Folder</span>
            <span>Status</span>
            <span>Chunks</span>
          </div>
          {documents.map((document) => (
            <div key={document.id} className="grid grid-cols-[1.4fr_.7fr_.7fr_.6fr] gap-3 border-b border-black/5 px-4 py-3 text-sm last:border-0 dark:border-white/5">
              <span className="truncate font-medium">{document.file_name}</span>
              <span className="truncate text-black/60 dark:text-white/60">{document.folder}</span>
              <span className={document.status === "completed" ? "text-pine" : "text-coral"}>{document.status}</span>
              <span>{document.chunk_count}</span>
            </div>
          ))}
          {!documents.length && <p className="px-4 py-10 text-center text-sm text-black/50 dark:text-white/50">No documents uploaded yet.</p>}
        </div>
      </section>
    </AppShell>
  );
}
