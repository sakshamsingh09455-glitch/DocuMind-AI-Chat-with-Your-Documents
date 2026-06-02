"use client";

import { useEffect, useState } from "react";
import { BarChart3, FileText, MessageSquare, UploadCloud, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Stat } from "@/components/Stats";
import { api } from "@/lib/api";

type Stats = {
  total_users: number;
  total_documents: number;
  total_chats: number;
  failed_uploads: number;
  questions_asked: number;
  documents_uploaded_per_day: { date: string; count: number }[];
  most_used_documents: { name: string; count: number }[];
};

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api<Stats>("/admin/stats").then(setStats).catch(() => {});
  }, []);

  return (
    <AppShell>
      <section className="mx-auto max-w-6xl px-5 py-6">
        <h1 className="text-2xl font-semibold">Admin Analytics</h1>
        <p className="mb-6 text-sm text-black/55 dark:text-white/55">Usage, upload health, chat volume, and knowledge-base activity.</p>
        <div className="mb-6 grid gap-4 md:grid-cols-5">
          <Stat icon={Users} label="Users" value={stats?.total_users ?? 0} />
          <Stat icon={FileText} label="Documents" value={stats?.total_documents ?? 0} tone="gold" />
          <Stat icon={MessageSquare} label="Chats" value={stats?.total_chats ?? 0} />
          <Stat icon={UploadCloud} label="Failed uploads" value={stats?.failed_uploads ?? 0} tone="coral" />
          <Stat icon={BarChart3} label="Questions" value={stats?.questions_asked ?? 0} tone="gold" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Documents uploaded per day">
            {(stats?.documents_uploaded_per_day || []).map((row) => (
              <div key={row.date} className="flex items-center justify-between border-b border-black/5 py-2 text-sm last:border-0 dark:border-white/5">
                <span>{row.date}</span>
                <span className="font-semibold">{row.count}</span>
              </div>
            ))}
          </Panel>
          <Panel title="Most used documents">
            {(stats?.most_used_documents || []).map((row) => (
              <div key={row.name} className="flex items-center justify-between gap-4 border-b border-black/5 py-2 text-sm last:border-0 dark:border-white/5">
                <span className="truncate">{row.name}</span>
                <span className="font-semibold">{row.count}</span>
              </div>
            ))}
          </Panel>
        </div>
      </section>
    </AppShell>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-black/10 bg-white p-4 shadow-panel dark:border-white/10 dark:bg-[#181c24]">
      <h2 className="mb-3 font-semibold">{title}</h2>
      <div>{children}</div>
    </div>
  );
}
