"use client";

import React, { useState, useEffect } from "react";
import { db, Lead, User, LeadStatus } from "@/lib/db";
import { PlusCircle, UserCheck, MessageSquare, Tag, FileText, CheckCircle2, ChevronRight, X, Calendar, Edit3 } from "lucide-react";
import { toast } from "sonner";

const COLUMNS: { id: LeadStatus; label: string; color: string }[] = [
  { id: "new", label: "New", color: "border-t-blue-500 bg-blue-500/5" },
  { id: "contacted", label: "Contacted", color: "border-t-purple-500 bg-purple-500/5" },
  { id: "follow_up", label: "Follow Up", color: "border-t-amber-500 bg-amber-500/5" },
  { id: "interested", label: "Interested", color: "border-t-teal-500 bg-teal-500/5" },
  { id: "converted", label: "Converted", color: "border-t-emerald-500 bg-emerald-500/5" },
  { id: "closed", label: "Closed", color: "border-t-red-500 bg-red-500/5" },
];

export default function LeadsKanban() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [agents, setAgents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Detail panel overlay state
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [noteEdit, setNoteEdit] = useState("");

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
      const user = getSessionUser();
      if (!user) return;
      const list = await db.getLeads(user.id);
      const userList = await db.getUsers();
      setLeads(list);
      setAgents(userList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // HTML5 Drag & Drop
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("leadId", id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: LeadStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("leadId");
    if (!id) return;

    const user = getSessionUser();
    if (!user) return;

    try {
      const originalLead = leads.find((l) => l.id === id);
      if (!originalLead) return;

      // Update lead status in state
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: targetStatus, updatedAt: new Date() } : l))
      );

      // Persist in database
      await db.updateLead(user.id, id, { status: targetStatus });
      await db.createLog({
        userId: user.id,
        action: `Moved Lead ${originalLead.contact?.name || ""} to ${targetStatus}`,
        entity: "Lead",
      });

      toast.success(`Moved lead to ${targetStatus}`);
    } catch (err) {
      toast.error("Failed to update lead status");
      loadData(); // Revert
    }
  };

  const handleAssignAgent = async (leadId: string, agentId: string) => {
    const user = getSessionUser();
    if (!user) return;

    try {
      const agent = agents.find((a) => a.id === agentId);
      await db.updateLead(user.id, leadId, { assignedTo: agentId });
      
      // Update local state
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, assignedTo: agentId, agent } : l))
      );
      
      if (activeLead?.id === leadId) {
        setActiveLead((prev) => prev ? { ...prev, assignedTo: agentId, agent } : null);
      }

      await db.createLog({
        userId: user.id,
        action: `Assigned Lead to ${agent?.name || "Unassigned"}`,
        entity: "Lead",
      });

      toast.success(`Assigned to ${agent?.name || "Unassigned"}`);
    } catch (err) {
      toast.error("Failed to assign agent");
    }
  };

  const handleSaveNotes = async () => {
    if (!activeLead) return;
    const user = getSessionUser();
    if (!user) return;

    try {
      await db.updateLead(user.id, activeLead.id, { source: noteEdit });
      if (activeLead.contactId) {
        await db.updateContact(user.id, activeLead.contactId, { notes: noteEdit });
      }
      setActiveLead((prev) => prev ? { ...prev, source: noteEdit, contact: prev.contact ? { ...prev.contact, notes: noteEdit } : undefined } : null);
      toast.success("Notes saved");
      loadData();
    } catch (err) {
      toast.error("Failed to save notes");
    }
  };

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Leads Pipeline</h1>
        <p className="text-sm text-zinc-400">Drag & drop leads across columns to update their sales funnel status.</p>
      </div>

      {/* Board Column Container */}
      <div className="flex-1 flex gap-4 overflow-x-auto pb-4 items-start select-none">
        {COLUMNS.map((col) => {
          const colLeads = leads.filter((l) => l.status === col.id);

          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`w-72 flex-shrink-0 rounded-2xl border-t-2 border border-white/5 p-4 flex flex-col max-h-full ${col.color}`}
            >
              {/* Column Title Header */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  {col.label}
                </span>
                <span className="text-[10px] bg-white/5 text-zinc-400 font-bold px-2 py-0.5 rounded-full">
                  {colLeads.length}
                </span>
              </div>

              {/* Scrollable list inside column */}
              <div className="space-y-3 overflow-y-auto flex-1 pr-1 py-1">
                {colLeads.map((lead) => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    onClick={() => {
                      setActiveLead(lead);
                      setNoteEdit(lead.contact?.notes || "");
                    }}
                    className="p-4 rounded-xl bg-zinc-950/60 hover:bg-zinc-950 border border-white/5 hover:border-emerald-500/30 transition cursor-grab active:cursor-grabbing space-y-3 group"
                  >
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-200 group-hover:text-white transition">
                        {lead.contact?.name}
                      </h4>
                      <p className="text-[10px] text-zinc-500 mt-1 truncate">{lead.contact?.company || "No Company"}</p>
                    </div>

                    {lead.contact?.notes && (
                      <p className="text-[10px] text-zinc-400 bg-white/[0.01] border border-white/5 rounded-lg p-2 line-clamp-2">
                        {lead.contact.notes}
                      </p>
                    )}

                    {lead.contact?.tags && lead.contact.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {lead.contact.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-white/5 text-zinc-400"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer Assignee */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-white/5">
                      <span className="text-[9px] text-zinc-500 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>

                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <UserCheck className="w-3 h-3 text-zinc-500" />
                        <select
                          value={lead.assignedTo || ""}
                          onChange={(e) => handleAssignAgent(lead.id, e.target.value)}
                          className="bg-transparent text-[10px] text-zinc-400 hover:text-white border-none p-0 focus:ring-0 focus:outline-none max-w-[80px]"
                        >
                          <option value="" className="bg-zinc-950">Unassigned</option>
                          {agents.map((agent) => (
                            <option key={agent.id} value={agent.id} className="bg-zinc-950 text-white">
                              {agent.name.split(" ")[0]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}

                {colLeads.length === 0 && (
                  <div className="text-center py-8 text-[11px] text-zinc-600 border border-dashed border-white/5 rounded-xl bg-white/[0.005]">
                    Drop leads here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Side drawer detail editor */}
      {activeLead && (
        <div className="fixed inset-y-0 right-0 w-80 bg-zinc-950 border-l border-white/5 p-6 shadow-2xl z-50 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">
                  Lead Details
                </span>
                <h3 className="font-bold text-white text-sm mt-1">{activeLead.contact?.name}</h3>
              </div>
              <button
                onClick={() => setActiveLead(null)}
                className="p-1 rounded-lg text-zinc-500 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] text-zinc-500 block">Status</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 capitalize font-medium inline-block mt-1">
                  {activeLead.status}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-zinc-500 block">Phone</span>
                <span className="text-zinc-300 font-mono inline-block mt-1">{activeLead.contact?.phone}</span>
              </div>

              <div>
                <span className="text-[10px] text-zinc-500 block">Source Channel</span>
                <span className="text-zinc-300 inline-block mt-1">{activeLead.source || "Direct Web"}</span>
              </div>

              <div className="pt-2">
                <label className="block text-[10px] text-zinc-500 mb-1.5 uppercase font-semibold">
                  Lead Notes
                </label>
                <textarea
                  value={noteEdit}
                  onChange={(e) => setNoteEdit(e.target.value)}
                  className="w-full h-32 p-3 bg-white/[0.02] border border-white/10 rounded-xl text-zinc-300 focus:outline-none focus:border-emerald-500 resize-none"
                  placeholder="Type notes for this lead..."
                />
                <button
                  onClick={handleSaveNotes}
                  className="mt-2 w-full h-8 bg-emerald-500 text-black font-semibold text-xs rounded-lg transition hover:brightness-110 flex items-center justify-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Save Notes
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5">
            <span className="text-[9px] text-zinc-500 block">Created</span>
            <span className="text-[10px] text-zinc-400">
              {new Date(activeLead.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
