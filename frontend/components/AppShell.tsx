"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, FileUp, LayoutDashboard, LogOut, MessageSquareText, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { clearSession, getToken, getUser, User } from "@/lib/api";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload", icon: FileUp },
  { href: "/chat", label: "Chat", icon: MessageSquareText },
  { href: "/admin", label: "Admin", icon: BarChart3 }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (!getToken() && pathname !== "/login") router.replace("/login");
    setUser(getUser());
  }, [pathname, router]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function logout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-[#12151b] dark:text-[#f6f2e8]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-black/10 bg-white/80 px-4 py-5 backdrop-blur dark:border-white/10 dark:bg-[#181c24]/85 lg:block">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-pine text-white">D</div>
          <div>
            <p className="text-sm font-semibold">DocuMind AI</p>
            <p className="text-xs text-black/50 dark:text-white/50">Knowledge base chat</p>
          </div>
        </Link>
        <nav className="mt-8 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
                  active ? "bg-pine text-white" : "text-black/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 space-y-3">
          <div className="rounded-md border border-black/10 p-3 text-sm dark:border-white/10">
            <p className="font-medium">{user?.name || "DocuMind user"}</p>
            <p className="truncate text-xs text-black/50 dark:text-white/50">{user?.email}</p>
          </div>
          <div className="flex gap-2">
            <button
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
              onClick={() => setDark((value) => !value)}
              className="grid h-10 flex-1 place-items-center rounded-md border border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              aria-label="Log out"
              title="Log out"
              onClick={logout}
              className="grid h-10 flex-1 place-items-center rounded-md border border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
      <main className="min-h-screen lg:pl-64">{children}</main>
    </div>
  );
}
