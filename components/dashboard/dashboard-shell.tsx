"use client";

import React, { useState } from "react";
import Sidebar from "./sidebar";
import { Menu, X, Bell, Search, Sparkles, MessageSquare, LogOut, CheckCircle } from "lucide-react";
import Link from "next/link";
import { logout } from "@/actions/auth";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#070709] font-sans relative">
      {/* Background gradients */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/5 rounded-full blur-[120px]" />

      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <div
        className={`md:hidden fixed inset-y-0 left-0 w-64 z-50 bg-zinc-950 border-r border-white/5 transition-transform duration-300 transform ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/5 bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-black font-bold">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-white">Omni CRM</span>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4" onClick={() => setMobileMenuOpen(false)}>
          <Sidebar />
        </div>
      </div>

      {/* Content wrapper */}
      <div className="flex flex-col flex-1 overflow-hidden relative z-10">
        {/* Top Header */}
        <header className="h-16 border-b border-white/5 bg-zinc-950/20 backdrop-blur-md flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Quick search */}
            <div className="relative max-w-xs hidden sm:block">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search CRM..."
                className="h-9 w-60 pl-10 pr-4 rounded-full bg-white/[0.03] border border-white/5 text-xs text-zinc-300 focus:border-emerald-500 focus:bg-white/[0.05] focus:outline-none transition-all placeholder:text-zinc-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Meta WhatsApp Connection Status Indicator */}
            <div className="flex items-center gap-2 px-3 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="hidden xs:inline">Meta Cloud API Online</span>
            </div>

            {/* Notifications icon */}
            <button className="p-2 rounded-xl bg-white/[0.02] border border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 transition relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            </button>
          </div>
        </header>

        {/* Dynamic Inner Page viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#09090b]">
          {children}
        </main>
      </div>
    </div>
  );
}
