"use client";

import React, { useState, useEffect } from "react";
import { signup } from "@/actions/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MessageSquare, ShieldAlert, Sparkles, UserPlus, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync newly registered user with localStorage crm_users list
  useEffect(() => {
    const syncUser = () => {
      try {
        const cookies = document.cookie.split(";");
        const regCookie = cookies.find((c) => c.trim().startsWith("new_registered_user="));
        if (regCookie) {
          const val = decodeURIComponent(regCookie.split("=")[1]);
          const userObj = JSON.parse(val);

          // Get existing users from localStorage
          const localUsersRaw = localStorage.getItem("crm_users");
          let usersList = [];
          if (localUsersRaw) {
            usersList = JSON.parse(localUsersRaw);
          }
          
          // Append if not exists
          if (!usersList.some((u: any) => u.email.toLowerCase() === userObj.email.toLowerCase())) {
            usersList.push(userObj);
            localStorage.setItem("crm_users", JSON.stringify(usersList));
          }

          // Clear temporary cookie
          document.cookie = "new_registered_user=; Path=/; Max-Age=0;";
        }
      } catch (err) {
        console.error("Failed to sync registered user to local mock DB:", err);
      }
    };
    syncUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const res = await signup(formData);
      if (res.error) {
        setError(res.error);
      } else {
        toast.success("Account created successfully!");
        
        // Sync registered user immediately
        if (res.user) {
          const localUsersRaw = localStorage.getItem("crm_users");
          let usersList = [];
          if (localUsersRaw) {
            usersList = JSON.parse(localUsersRaw);
          }
          if (!usersList.some((u: any) => u.email.toLowerCase() === res.user.email.toLowerCase())) {
            usersList.push(res.user);
            localStorage.setItem("crm_users", JSON.stringify(usersList));
          }
        }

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
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-3xl" />

      {/* Card container */}
      <div className="relative w-full max-w-md bg-white/[0.02] border border-white/5 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black shadow-lg mb-3">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            Create CRM Workspace
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Get started with secure multi-tenant data isolation</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              required
              className="w-full h-10 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
              placeholder="e.g. Sarah Connor"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              className="w-full h-10 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
              placeholder="e.g. sarah@skynet.org"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                name="password"
                required
                className="w-full h-10 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
                placeholder="••••••"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                required
                className="w-full h-10 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
                placeholder="••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold rounded-xl text-sm transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 mt-4 shadow-md"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-zinc-400">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-400 font-semibold hover:underline flex items-center justify-center gap-1.5 mt-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
