"use client";

import React, { useState, useEffect } from "react";
import { db, Automation } from "@/lib/db";
import { Cpu, Plus, Power, Trash2, X, Check, ArrowRight, Play, ToggleLeft, ToggleRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function AutomationBuilder() {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [triggerType, setTriggerType] = useState("lead_created");
  const [actionType, setActionType] = useState("send_welcome_message");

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

  const loadAutomations = async () => {
    const user = getSessionUser();
    if (!user) return;
    const list = await db.getAutomations(user.id);
    setAutomations(list);
  };

  useEffect(() => {
    loadAutomations();
  }, []);

  const handleToggleActive = async (id: string, currentVal: boolean) => {
    const user = getSessionUser();
    if (!user) return;

    try {
      await db.updateAutomation(user.id, id, { isActive: !currentVal });
      setAutomations((prev) =>
        prev.map((a) => (a.id === id ? { ...a, isActive: !currentVal } : a))
      );
      toast.success(currentVal ? "Rule deactivated" : "Rule activated");
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    const user = getSessionUser();
    if (!user) return;

    if (confirm("Are you sure you want to delete this rule?")) {
      await db.deleteAutomation(user.id, id);
      toast.success("Rule deleted");
      loadAutomations();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error("Rule name is required.");
      return;
    }

    const user = getSessionUser();
    if (!user) {
      toast.error("User session missing.");
      return;
    }

    try {
      await db.createAutomation(user.id, {
        name,
        triggerType,
        actionType,
        isActive: true,
      });

      await db.createLog({
        userId: user.id,
        action: `Created Automation Rule "${name}"`,
        entity: "Automation",
      });

      toast.success("Automation rule created.");
      setIsModalOpen(false);
      loadAutomations();
    } catch (err) {
      toast.error("Failed to save rule.");
    }
  };

  const getTriggerLabel = (type: string) => {
    switch (type) {
      case "lead_created":
        return "Lead Created in CRM";
      case "no_reply_24h":
        return "No Customer Reply for 24 Hours";
      case "tag_added":
        return "Contact Tag Attached";
      default:
        return type.replace("_", " ");
    }
  };

  const getActionLabel = (type: string) => {
    switch (type) {
      case "send_welcome_message":
        return "Send Welcome Template";
      case "send_followup":
        return "Send Follow-up Template";
      case "notify_agent":
        return "Notify Assigned Agent";
      default:
        return type.replace("_", " ");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Workflow Automations</h1>
          <p className="text-sm text-zinc-400">Trigger automatic WhatsApp template sends based on lead pipeline movements.</p>
        </div>
        <button
          onClick={() => {
            setName("");
            setTriggerType("lead_created");
            setActionType("send_welcome_message");
            setIsModalOpen(true);
          }}
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold text-sm transition hover:brightness-110 flex items-center justify-center gap-2 shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Rule
        </button>
      </div>

      {/* Rules list */}
      {automations.length === 0 ? (
        <div className="h-64 rounded-2xl border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center p-6 text-center">
          <Cpu className="w-10 h-10 text-zinc-600 mb-3" />
          <h3 className="text-sm font-semibold text-zinc-300">No automation rules</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs">
            Link triggers like 'Lead Created' to actions like 'Send Welcome Message' instantly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {automations.map((rule) => (
            <div
              key={rule.id}
              className={`p-6 rounded-3xl border transition duration-300 flex flex-col justify-between space-y-6 ${
                rule.isActive
                  ? "bg-emerald-500/[0.01] border-emerald-500/10 hover:border-emerald-500/20"
                  : "bg-white/[0.005] border-white/5 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl border ${
                    rule.isActive
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-white/5 border-white/10 text-zinc-400"
                  }`}>
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-200 text-xs sm:text-sm">{rule.name}</h3>
                    <span className="text-[10px] text-zinc-500 font-mono">ID: {rule.id}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(rule.id, rule.isActive)}
                    className="p-1 rounded-lg hover:bg-white/5 transition"
                    title={rule.isActive ? "Deactivate" : "Activate"}
                  >
                    {rule.isActive ? (
                      <ToggleRight className="w-8 h-8 text-emerald-400 cursor-pointer" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-zinc-600 cursor-pointer" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(rule.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Logic Flow Widget */}
              <div className="flex items-center gap-4 bg-zinc-950/40 border border-white/5 rounded-2xl p-4 text-xs font-mono">
                <div className="flex-1">
                  <span className="text-[9px] text-zinc-500 block uppercase font-semibold">IF TRIGGER</span>
                  <span className="text-zinc-300 font-semibold mt-1 block">{getTriggerLabel(rule.triggerType)}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div className="flex-1">
                  <span className="text-[9px] text-zinc-500 block uppercase font-semibold">THEN ACTION</span>
                  <span className="text-emerald-400 font-semibold mt-1 block">{getActionLabel(rule.actionType)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Builder Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-zinc-950 border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" /> Create Automation Rule
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Rule Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                  placeholder="e.g. Lead Created Auto Welcomer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Trigger Type (WHEN)
                </label>
                <select
                  value={triggerType}
                  onChange={(e) => setTriggerType(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                >
                  <option value="lead_created">Lead is created in Pipeline</option>
                  <option value="no_reply_24h">No reply from contact for 24 Hours</option>
                  <option value="tag_added">New Tag is assigned to Contact</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Action Type (THEN)
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                >
                  <option value="send_welcome_message">Sendapproved HSM welcome template</option>
                  <option value="send_followup">Send HSM follow-up template</option>
                  <option value="notify_agent">Alert agent via notification</option>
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
                  Save Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
