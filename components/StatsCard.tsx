"use client";
import { LucideIcon } from "lucide-react";
import clsx from "clsx";

interface Props {
  label: string;
  value: number;
  icon: LucideIcon;
  color: "yellow" | "green" | "blue" | "purple";
}

const colorMap = {
  yellow: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  green:  "text-green-400  bg-green-500/10  border-green-500/20",
  blue:   "text-blue-400   bg-blue-500/10   border-blue-500/20",
  purple: "text-purple-400 bg-purple-500/10 border-purple-500/20",
};

export default function StatsCard({ label, value, icon: Icon, color }: Props) {
  return (
    <div className={clsx("glass rounded-xl p-5 border flex items-center gap-4", colorMap[color])}>
      <div className={clsx("p-3 rounded-lg border", colorMap[color])}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-sm text-white/50">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
