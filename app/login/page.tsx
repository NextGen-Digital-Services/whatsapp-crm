"use client";

import React, { useState } from "react";
import { login } from "@/actions/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MessageSquare, ShieldAlert, Sparkles, UserCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quick credentials list for mock testing
  const mockLogins = [
    { name: "Sarah (Super Admin)", email: "sarah@example.com", role: "Super Admin" },
    { name: "John (Admin)", email: "john@example.com", role: "Admin" },
    { name: "Jane (Agent)", email: "jane@example.com", role: "Agent" },
  ];

  const handleMockLogin = async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = new FormData();
      data.append("email", email);
      data.append("password", "mockpassword");
      
      const res = await login(data);
      if (res.error) {
        setError(res.error);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData(e.currentTarget);
      const res = await login(formData);
      if (res.error) {
        setError(res.error);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-radial from-slate-900 via-zinc-950 to-black text-white p-6 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-3xl" />

      {/* Main glass box */}
      <div className="relative w-full max-w-md bg-white/[0.02] border border-white/5 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black shadow-lg mb-4">
            <MessageSquare className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            Omni WhatsApp CRM
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Enterprise-grade communication hub</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              className="w-full h-11 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
              placeholder="e.g. name@company.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              className="w-full h-11 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold rounded-xl text-sm transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 mt-6 shadow-md"
          >
            {loading ? "Authenticating..." : "Sign In to Workspace"}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-zinc-400">
          Don't have an account?{" "}
          <Link href="/signup" className="text-emerald-400 font-semibold hover:underline">
            Register Workspace
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Developer Sandbox Accounts:</span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {mockLogins.map((mock) => (
              <button
                key={mock.email}
                onClick={() => handleMockLogin(mock.email)}
                disabled={loading}
                className="w-full h-10 px-4 rounded-xl bg-white/[0.01] hover:bg-white/[0.05] border border-white/5 text-left text-xs flex items-center justify-between transition text-zinc-300 group"
              >
                <span className="font-medium group-hover:text-white flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400" />
                  {mock.name}
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider group-hover:text-zinc-400">
                  {mock.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
