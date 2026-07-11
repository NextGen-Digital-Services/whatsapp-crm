"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/actions/auth";
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  GitBranch,
  FileCode,
  Megaphone,
  Cpu,
  BarChart3,
  Users2,
  Settings,
  LogOut,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface User {
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Read session cookie client-side
    const getSession = () => {
      try {
        const cookies = document.cookie.split(";");
        const sessionCookie = cookies.find((c) => c.trim().startsWith("crm_session="));
        if (sessionCookie) {
          const val = decodeURIComponent(sessionCookie.split("=")[1]);
          setUser(JSON.parse(val));
        }
      } catch (err) {
        console.error("Failed to parse crm_session cookie", err);
      }
    };
    getSession();
  }, []);

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Inbox", href: "/dashboard/inbox", icon: MessageSquare, badge: 2 },
    { name: "Contacts", href: "/dashboard/contacts", icon: Users },
    { name: "Leads", href: "/dashboard/leads", icon: GitBranch },
    { name: "Templates", href: "/dashboard/templates", icon: FileCode },
    { name: "Campaigns", href: "/dashboard/campaigns", icon: Megaphone },
    { name: "Automation", href: "/dashboard/automations", icon: Cpu },
    { name: "Team", href: "/dashboard/team", icon: Users2 },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <aside className="w-64 h-screen hidden md:flex flex-col bg-zinc-950/40 border-r border-white/5 backdrop-blur-xl relative flex-shrink-0">
      {/* Brand logo */}
      <div className="h-16 px-6 border-b border-white/5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-black font-bold">
          <MessageSquare className="w-4 h-4" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-tight text-white flex items-center gap-1.5">
            Omni CRM
            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1 py-0.2 rounded font-mono">v1.0</span>
          </span>
        </div>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between px-3 h-10 rounded-xl text-sm transition-all group relative ${
                isActive
                  ? "bg-white/[0.04] text-white border-l-2 border-emerald-400 font-medium"
                  : "text-zinc-400 hover:text-white hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4.5 h-4.5 transition-colors ${isActive ? "text-emerald-400" : "text-zinc-400 group-hover:text-white"}`} />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="h-5 px-1.5 flex items-center justify-center text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 shadow-sm animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile */}
      <div className="p-4 border-t border-white/5 bg-zinc-950/20">
        <div className="flex items-center justify-between p-2 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition group">
          <div className="flex items-center gap-3">
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full border border-white/10 bg-zinc-800" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase">
                {user?.name ? user.name.slice(0, 2) : "US"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-zinc-200 group-hover:text-white truncate max-w-[100px]">
                {user?.name || "Loading..."}
              </span>
              <span className="text-[10px] text-zinc-500 capitalize">{user?.role?.toLowerCase().replace("_", " ") || "Agent"}</span>
            </div>
          </div>
          <button
            onClick={() => logout()}
            title="Log Out"
            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
