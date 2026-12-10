
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

export default function StatCard({
  title,
  value,
  change,
  icon: Icon,
  color,
  bg,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`rounded-lg p-2 ${bg}`}>
          <Icon size={20} className={color} />
        </div>
      </div>

      <h2 className="mt-5 text-3xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-3 text-xs text-slate-400">{change}</p>
    </div>
  );
}
