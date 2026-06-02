"use client";

import { FormEvent, useState } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api, DocumentItem } from "@/lib/api";

export default function UploadPage() {
  const [uploaded, setUploaded] = useState<DocumentItem | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setUploaded(null);
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await api<DocumentItem>("/documents/upload", { method: "POST", body: form });
      setUploaded(result);
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <section className="mx-auto max-w-3xl px-5 py-6">
        <h1 className="text-2xl font-semibold">Upload Document</h1>
        <p className="mb-6 text-sm text-black/55 dark:text-white/55">PDF, DOCX, and TXT files are extracted, cleaned, chunked, and prepared for chat.</p>
        <form onSubmit={submit} className="space-y-4 rounded-md border border-black/10 bg-white p-5 shadow-panel dark:border-white/10 dark:bg-[#181c24]">
          <label className="block text-sm">
            File
            <input required name="file" type="file" accept=".pdf,.docx,.txt" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2 dark:border-white/10" />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm">
              Folder
              <input name="folder" defaultValue="General" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2 dark:border-white/10 dark:bg-transparent" />
            </label>
            <label className="block text-sm">
              Tags
              <input name="tags" placeholder="finance, policy, notes" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2 dark:border-white/10 dark:bg-transparent" />
            </label>
          </div>
          {error && <p className="rounded-md bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
          {uploaded && (
            <div className="rounded-md bg-pine/10 px-3 py-2 text-sm text-pine">
              {uploaded.file_name} processed with {uploaded.chunk_count} chunks.
            </div>
          )}
          <button disabled={loading} className="flex items-center gap-2 rounded-md bg-pine px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
            {loading ? "Processing..." : "Upload and process"}
          </button>
        </form>
      </section>
    </AppShell>
  );
}
