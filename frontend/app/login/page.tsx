"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { BrainCircuit, LogIn } from "lucide-react";
import { api, setSession } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await api<{ token: string; user: never }>(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password")
        })
      });
      setSession(result.token, result.user);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4 text-ink">
      <section className="w-full max-w-md rounded-md border border-black/10 bg-white p-6 shadow-panel">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-pine text-white">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">DocuMind AI</h1>
            <p className="text-sm text-black/55">Sign in to your document knowledge base.</p>
          </div>
        </div>
        <div className="mb-5 grid grid-cols-2 rounded-md border border-black/10 p-1">
          {(["signup", "login"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setMode(item)}
              className={`rounded px-3 py-2 text-sm capitalize ${mode === item ? "bg-ink text-white" : "hover:bg-black/5"}`}
            >
              {item}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-4">
          {mode === "signup" && (
            <label className="block text-sm">
              Name
              <input name="name" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" placeholder="Saksham" />
            </label>
          )}
          <label className="block text-sm">
            Email
            <input required type="email" name="email" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" placeholder="you@example.com" />
          </label>
          <label className="block text-sm">
            Password
            <input required minLength={6} type="password" name="password" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" placeholder="At least 6 characters" />
          </label>
          {error && <p className="rounded-md bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-md bg-pine px-4 py-2 font-medium text-white disabled:opacity-60">
            <LogIn className="h-4 w-4" />
            {loading ? "Working..." : mode === "signup" ? "Create account" : "Log in"}
          </button>
        </form>
      </section>
    </main>
  );
}
