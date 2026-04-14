"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Clock, CheckCircle2, Send, Users, UserCheck,
  RefreshCw, LayoutDashboard, Instagram, Facebook, Linkedin,
  AlertCircle,
} from "lucide-react";
import PostCard   from "@/components/PostCard";
import LeadsTable from "@/components/LeadsTable";
import StatsCard  from "@/components/StatsCard";
import type { Post, Lead, DashboardStats } from "@/lib/types";
import clsx from "clsx";

type Tab = "pending" | "approved" | "posted" | "all" | "leads";

// ── Simple client-side key prompt ─────────────────────────────────────────────
function useApiKey() {
  const [key, setKey] = useState("");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("dashboard_api_key") || "";
    if (stored) { setKey(stored); setVerified(true); }
  }, []);

  function save(k: string) {
    sessionStorage.setItem("dashboard_api_key", k);
    setKey(k); setVerified(true);
  }

  return { key, verified, save };
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { key, verified, save } = useApiKey();
  const [inputKey, setInputKey] = useState("");

  const [posts,   setPosts]   = useState<Post[]>([]);
  const [leads,   setLeads]   = useState<Lead[]>([]);
  const [stats,   setStats]   = useState<DashboardStats | null>(null);
  const [tab,     setTab]     = useState<Tab>("pending");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const fetchData = useCallback(async (apiKey: string) => {
    setLoading(true); setError(null);
    try {
      const [postsRes, leadsRes] = await Promise.all([
        fetch("/api/posts", { headers: { "x-api-key": apiKey } }),
        fetch("/api/leads", { headers: { "x-api-key": apiKey } }),
      ]);
      if (!postsRes.ok) throw new Error("Invalid API key or server error");
      const postsData = await postsRes.json();
      const leadsData = await leadsRes.json();
      setPosts(postsData.posts || []);
      setStats(postsData.stats || null);
      setLeads(leadsData.leads || []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (verified && key) fetchData(key);
  }, [verified, key, fetchData]);

  // ── Auth gate ──────────────────────────────────────────────────────────────
  if (!verified) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass rounded-2xl p-8 w-full max-w-sm flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="text-blue-400" size={28} />
            <div>
              <h1 className="text-lg font-bold text-white">AI Content Dashboard</h1>
              <p className="text-xs text-white/40">Enter your API key to continue</p>
            </div>
          </div>
          <input
            type="password"
            placeholder="Dashboard API Key"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save(inputKey)}
            className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-blue-500"
          />
          <button
            onClick={() => save(inputKey)}
            className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2 font-medium transition-colors"
          >
            Unlock Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ── Filtered posts ─────────────────────────────────────────────────────────
  const filtered = tab === "all" || tab === "leads"
    ? posts
    : posts.filter((p) => p.status === tab);

  // ── Tab config ─────────────────────────────────────────────────────────────
  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "pending",  label: "Pending",  count: stats?.pending  },
    { id: "approved", label: "Approved", count: stats?.approved },
    { id: "posted",   label: "Posted",   count: stats?.posted   },
    { id: "all",      label: "All Posts" },
    { id: "leads",    label: "Leads",    count: stats?.newLeads },
  ];

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-600">
            <LayoutDashboard size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AI Content Dashboard</h1>
            <p className="text-xs text-white/40">Review &amp; approve your daily social posts</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-white/30 text-xs">
          <Instagram size={16} className="text-pink-400" />
          <Facebook  size={16} className="text-blue-400" />
          <Linkedin  size={16} className="text-sky-400"  />
          <span className="mx-1">|</span>
          <button
            onClick={() => fetchData(key)}
            disabled={loading}
            className="flex items-center gap-1 glass px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/60 disabled:opacity-40"
          >
            <RefreshCw size={13} className={clsx(loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="mb-6 glass border border-red-500/30 rounded-xl p-4 flex items-center gap-3 text-red-300 text-sm">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {/* ── Stats Cards ── */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatsCard label="Pending Review" value={stats.pending}    icon={Clock}        color="yellow" />
          <StatsCard label="Approved"        value={stats.approved}  icon={CheckCircle2} color="green"  />
          <StatsCard label="Posted"          value={stats.posted}    icon={Send}         color="blue"   />
          <StatsCard label="New Leads"       value={stats.newLeads}  icon={UserCheck}    color="purple" />
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={clsx(
              "text-sm px-4 py-1.5 rounded-full border transition-colors flex items-center gap-1.5",
              tab === t.id
                ? "bg-blue-600 border-blue-500 text-white"
                : "glass border-white/10 text-white/50 hover:text-white"
            )}
          >
            {t.id === "leads" ? <Users size={13} /> : null}
            {t.label}
            {t.count !== undefined && (
              <span className={clsx(
                "text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center",
                tab === t.id ? "bg-white/20" : "bg-white/10"
              )}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="flex items-center justify-center py-24 text-white/30">
          <RefreshCw size={24} className="animate-spin mr-3" />
          Loading…
        </div>
      ) : tab === "leads" ? (
        <LeadsTable leads={leads} />
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center text-white/30">
          No {tab === "all" ? "" : tab} posts found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              apiKey={key}
              onUpdate={() => fetchData(key)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
