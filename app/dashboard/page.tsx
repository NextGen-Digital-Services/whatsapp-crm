"use client";

import React, { useState, useEffect } from "react";
import { db, ActivityLog, Contact, Lead } from "@/lib/db";
import {
  Users,
  TrendingUp,
  MessageCircle,
  Percent,
  CheckCircle,
  History,
  ArrowUpRight,
  RefreshCw,
  GitBranch,
} from "lucide-react";
import {
  LeadsGrowthChart,
  MessagesTrendChart,
  AgentPerformanceChart,
  CampaignPerformanceChart,
} from "@/components/dashboard/analytics-charts";

export default function DashboardPage() {
  const [contactsCount, setContactsCount] = useState(0);
  const [leadsCount, setLeadsCount] = useState(0);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const getSessionUser = () => {
    try {
      const cookies = document.cookie.split(";");
      const sessionCookie = cookies.find((c) => c.trim().startsWith("crm_session="));
      if (sessionCookie) {
        const val = decodeURIComponent(sessionCookie.split("=")[1]);
        return JSON.parse(val);
      }
    } catch (err) {
      console.error("Failed to parse crm_session cookie", err);
    }
    return null;
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const currentUser = getSessionUser();
      if (!currentUser) return;

      const contactsList = await db.getContacts(currentUser.id);
      const leadsList = await db.getLeads(currentUser.id);
      const logsList = await db.getLogs(currentUser.id);

      setContactsCount(contactsList.length);
      setLeadsCount(leadsList.length);
      setLogs(logsList.slice(0, 5)); // show top 5 logs
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const kpis = [
    {
      title: "Total Contacts",
      value: contactsCount,
      change: "+12.3% this month",
      icon: Users,
      color: "from-blue-500/20 to-indigo-500/20 text-blue-400",
    },
    {
      title: "Active Leads",
      value: leadsCount,
      change: "+8.1% this week",
      icon: GitBranch,
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-400",
    },
    {
      title: "Messages Today",
      value: 1240,
      change: "+24% vs yesterday",
      icon: MessageCircle,
      color: "from-pink-500/20 to-purple-500/20 text-pink-400",
    },
    {
      title: "Conversion Rate",
      value: "22.4%",
      change: "+3.2% vs last month",
      icon: Percent,
      color: "from-amber-500/20 to-orange-500/20 text-amber-400",
    },
    {
      title: "Campaign Success",
      value: "98.7%",
      change: "Stable delivery rate",
      icon: CheckCircle,
      color: "from-teal-500/20 to-cyan-500/20 text-teal-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-sm text-zinc-400">Welcome to your WhatsApp CRM command center.</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 transition flex items-center gap-2 text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col justify-between hover:bg-white/[0.02] hover:border-white/10 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  {kpi.title}
                </span>
                <div className={`p-2 rounded-xl bg-gradient-to-tr ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white tracking-tight">
                  {loading ? "..." : kpi.value}
                </span>
                <p className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                  {kpi.change}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">Leads Growth</h3>
              <p className="text-xs text-zinc-500">Cumulative leads acquired over the last week.</p>
            </div>
            <span className="text-[10px] text-zinc-400 px-2 py-1 rounded bg-white/5 border border-white/5">
              Weekly
            </span>
          </div>
          <LeadsGrowthChart />
        </div>

        <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">Messages Trend</h3>
              <p className="text-xs text-zinc-500">Sent vs Received WhatsApp message volume.</p>
            </div>
            <span className="text-[10px] text-zinc-400 px-2 py-1 rounded bg-white/5 border border-white/5">
              Weekly
            </span>
          </div>
          <MessagesTrendChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">Agent Performance</h3>
              <p className="text-xs text-zinc-500">Total chat closures and responses by user.</p>
            </div>
          </div>
          <AgentPerformanceChart />
        </div>

        <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white">Campaign Distribution</h3>
              <p className="text-xs text-zinc-500">Successful bulk broadcast tracking stats.</p>
            </div>
          </div>
          <CampaignPerformanceChart />
        </div>

        {/* Audit Log Panel */}
        <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">Recent Activities</h3>
              <p className="text-xs text-zinc-500">Audit logs of actions within the CRM workspace.</p>
            </div>
            <History className="w-4 h-4 text-zinc-500" />
          </div>

          <div className="space-y-4 flex-1">
            {loading ? (
              <div className="space-y-2">
                <div className="h-10 bg-white/5 rounded-xl animate-pulse" />
                <div className="h-10 bg-white/5 rounded-xl animate-pulse" />
                <div className="h-10 bg-white/5 rounded-xl animate-pulse" />
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-8 text-xs text-zinc-500">No recent activity.</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex gap-3 text-xs bg-white/[0.01] border border-white/5 p-3 rounded-xl hover:bg-white/[0.02] transition">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold uppercase text-[10px]">
                    {log.user?.name.slice(0, 2) || "SY"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-zinc-300 truncate">{log.action}</p>
                    <span className="text-[10px] text-zinc-500">
                      {log.entity} • {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
