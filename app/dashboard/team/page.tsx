"use client";

import React, { useState, useEffect } from "react";
import { db, User } from "@/lib/db";
import { Users2, Plus, Mail, Shield, UserCheck, X, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function TeamPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"SUPER_ADMIN" | "ADMIN" | "AGENT">("AGENT");

  const loadTeam = async () => {
    const list = await db.getUsers();
    setUsers(list);
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      toast.error("Name and Email are required.");
      return;
    }

    try {
      // For mock purposes, directly append to local db cache
      const usersList = await db.getUsers();
      
      const newUser: User = {
        id: "user-" + Math.random().toString(36).substr(2, 9),
        name,
        email,
        role,
        avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?w=150`,
        createdAt: new Date(),
        updatedAt: new Date(),
        teamId: "team-1",
      };

      usersList.push(newUser);
      
      // Save locally
      if (typeof window !== "undefined") {
        localStorage.setItem("crm_users", JSON.stringify(usersList));
      }

      await db.createLog({
        userId: "user-1",
        action: `Added Agent ${name} with role ${role}`,
        entity: "Team",
      });

      toast.success("Agent added successfully!");
      setIsModalOpen(false);
      setName("");
      setEmail("");
      setRole("AGENT");
      loadTeam();
    } catch (err) {
      toast.error("Failed to add agent");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Team Management</h1>
          <p className="text-sm text-zinc-400">Add agents, assign security permissions, and coordinate allocations.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold text-sm transition hover:brightness-110 flex items-center justify-center gap-2 shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Agent
        </button>
      </div>

      {/* Grid of Team Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((member) => (
          <div
            key={member.id}
            className="p-6 rounded-3xl bg-white/[0.01] border border-white/5 hover:border-white/10 transition flex flex-col justify-between space-y-4"
          >
            <div className="flex items-center gap-4">
              {member.avatar ? (
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-12 h-12 rounded-full border border-white/10"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm uppercase">
                  {member.name.slice(0, 2)}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-white text-sm">{member.name}</h3>
                <span className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3" /> {member.email}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/5">
              <span className="text-[9px] text-zinc-500">System Role</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${
                member.role === "SUPER_ADMIN"
                  ? "bg-red-500/10 text-red-400 border-red-500/20"
                  : member.role === "ADMIN"
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  : "bg-blue-500/10 text-blue-400 border-blue-500/20"
              }`}>
                {member.role.toLowerCase().replace("_", " ")}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add Agent */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-zinc-950 border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Users2 className="w-5 h-5 text-emerald-400" /> Add Team Agent
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAgent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                  placeholder="e.g. Liam Neeson"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                  placeholder="e.g. liam@workspace.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  RBAC Role *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                >
                  <option value="AGENT">Agent (Inbox & Contacts only)</option>
                  <option value="ADMIN">Admin (Templates & Campaigns)</option>
                  <option value="SUPER_ADMIN">Super Admin (All permissions)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-10 px-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] text-sm text-zinc-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold text-sm transition hover:brightness-110 shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Add Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
