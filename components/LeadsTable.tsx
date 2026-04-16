"use client";
import type { Lead } from "@/lib/types";
import clsx from "clsx";

interface Props { leads: Lead[] }

const sourceBadge: Record<string, string> = {
  instagram: "badge-pending",
  facebook:  "badge-approved",
  linkedin:  "badge-posted",
  website:   "badge-new",
};

export default function LeadsTable({ leads }: Props) {
  if (!leads.length) {
    return (
      <div className="glass rounded-2xl p-12 text-center text-white/30">
        No leads captured yet.
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/40 text-left">
              {["Name", "Email", "Phone", "Source", "Applied For", "Status", "Date"].map((h) => (
                <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr
                key={lead.id}
                className="border-b border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-white">{lead.name}</td>
                <td className="px-4 py-3 text-white/60">{lead.email}</td>
                <td className="px-4 py-3 text-white/60">{lead.phone}</td>
                <td className="px-4 py-3">
                  <span className={clsx("text-xs px-2 py-0.5 rounded-full", sourceBadge[lead.source.toLowerCase()] || "badge-new")}>
                    {lead.source}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/60 max-w-[160px] truncate">{lead.appliedFor}</td>
                <td className="px-4 py-3">
                  <span className={clsx(
                    "text-xs px-2 py-0.5 rounded-full",
                    lead.status === "new"       ? "badge-pending"  :
                    lead.status === "contacted" ? "badge-approved" : "badge-posted"
                  )}>
                    {lead.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/40 whitespace-nowrap">
                  {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
