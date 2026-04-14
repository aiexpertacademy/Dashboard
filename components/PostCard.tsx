"use client";
import { useState } from "react";
import Image from "next/image";
import { CheckCircle, XCircle, Instagram, Facebook, Linkedin, CalendarDays, Tag } from "lucide-react";
import type { Post } from "@/lib/types";
import clsx from "clsx";

const TABS = ["Instagram", "Facebook", "LinkedIn"] as const;
type Tab = (typeof TABS)[number];

const tabContent: Record<Tab, (p: Post) => string> = {
  Instagram: (p) => p.instagramContent,
  Facebook:  (p) => p.facebookContent,
  LinkedIn:  (p) => p.linkedinContent,
};

const tabIcon: Record<Tab, React.ReactNode> = {
  Instagram: <Instagram size={14} />,
  Facebook:  <Facebook  size={14} />,
  LinkedIn:  <Linkedin  size={14} />,
};

const tabColor: Record<Tab, string> = {
  Instagram: "from-pink-500 to-purple-500",
  Facebook:  "from-blue-500 to-blue-700",
  LinkedIn:  "from-sky-500 to-blue-600",
};

interface Props {
  post: Post;
  apiKey: string;
  onUpdate: () => void;
}

export default function PostCard({ post, apiKey, onUpdate }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("Instagram");
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  async function handleAction(action: "approve" | "reject") {
    setLoading(action);
    try {
      const url = action === "approve" ? "/api/approve" : "/api/reject";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": apiKey },
        body: JSON.stringify({ id: post.id }),
      });
      if (!res.ok) throw new Error(await res.text());
      onUpdate();
    } catch (e) {
      alert(`Error: ${e}`);
    } finally {
      setLoading(null);
    }
  }

  const badgeClass = {
    pending:  "badge-pending",
    approved: "badge-approved",
    rejected: "badge-rejected",
    posted:   "badge-posted",
  }[post.status];

  return (
    <div className="glass rounded-2xl overflow-hidden flex flex-col">
      {/* Image */}
      {post.imageUrl ? (
        <div className="relative h-48 w-full bg-white/5">
          <Image src={post.imageUrl} alt={post.topic} fill className="object-cover" unoptimized />
        </div>
      ) : (
        <div className="h-48 w-full bg-gradient-to-br from-blue-900/40 to-purple-900/40 flex items-center justify-center">
          <span className="text-white/20 text-5xl">AI</span>
        </div>
      )}

      <div className="p-4 flex flex-col gap-3 flex-1">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm text-white/60 min-w-0">
            <Tag size={13} />
            <span className="truncate font-medium text-white">{post.topic}</span>
          </div>
          <span className={clsx("text-xs px-2 py-0.5 rounded-full shrink-0", badgeClass)}>
            {post.status}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/40">
          <CalendarDays size={12} />
          <span>Scheduled: {post.scheduleDate}</span>
        </div>

        {/* Platform Tabs */}
        <div className="flex gap-1 border-b border-white/10 pb-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                "flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors",
                activeTab === tab
                  ? `bg-gradient-to-r ${tabColor[tab]} text-white`
                  : "text-white/40 hover:text-white/70"
              )}
            >
              {tabIcon[tab]} {tab}
            </button>
          ))}
        </div>

        {/* Content Preview */}
        <div className="text-sm text-white/70 leading-relaxed flex-1 min-h-[80px] bg-white/5 rounded-lg p-3 overflow-y-auto max-h-32 whitespace-pre-wrap">
          {tabContent[activeTab](post)}
        </div>

        {/* Actions */}
        {post.status === "pending" && (
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => handleAction("approve")}
              disabled={!!loading}
              className="flex-1 flex items-center justify-center gap-2 bg-green-500/20 hover:bg-green-500/40 border border-green-500/30 text-green-300 text-sm py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <CheckCircle size={16} />
              {loading === "approve" ? "Approving…" : "Approve"}
            </button>
            <button
              onClick={() => handleAction("reject")}
              disabled={!!loading}
              className="flex-1 flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/40 border border-red-500/30 text-red-300 text-sm py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <XCircle size={16} />
              {loading === "reject" ? "Rejecting…" : "Reject"}
            </button>
          </div>
        )}

        {post.status === "approved" && (
          <p className="text-xs text-green-400 text-center py-2">
            Approved — will post at 10:00 AM
          </p>
        )}

        {post.status === "posted" && (
          <p className="text-xs text-blue-400 text-center py-2">
            Posted on {post.postedAt ? new Date(post.postedAt).toLocaleString() : "—"}
          </p>
        )}
      </div>
    </div>
  );
}
