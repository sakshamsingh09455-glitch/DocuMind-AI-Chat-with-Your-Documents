import { LucideIcon } from "lucide-react";

export function Stat({ icon: Icon, label, value, tone = "pine" }: { icon: LucideIcon; label: string; value: string | number; tone?: "pine" | "coral" | "gold" }) {
  const color = tone === "coral" ? "bg-coral" : tone === "gold" ? "bg-gold" : "bg-pine";
  return (
    <div className="rounded-md border border-black/10 bg-white p-4 shadow-panel dark:border-white/10 dark:bg-[#181c24]">
      <div className={`mb-4 grid h-9 w-9 place-items-center rounded-md text-white ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-sm text-black/55 dark:text-white/55">{label}</p>
    </div>
  );
}
