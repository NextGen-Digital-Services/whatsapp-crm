"use client";

import React, { useState, useEffect } from "react";
import { db, Campaign, Template, Contact } from "@/lib/db";
import {
  Megaphone,
  Plus,
  Play,
  Calendar,
  CheckCircle,
  AlertCircle,
  Users,
  FileCode,
  ArrowRight,
  TrendingUp,
  X,
  Check,
} from "lucide-react";
import { toast } from "sonner";

export default function CampaignsView() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [scheduleType, setScheduleType] = useState<"now" | "later">("now");
  const [scheduledAt, setScheduledAt] = useState("");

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
    const user = getSessionUser();
    if (!user) return;

    const campList = await db.getCampaigns(user.id);
    const tplList = await db.getTemplates(user.id);
    const contactList = await db.getContacts(user.id);

    setCampaigns(campList);
    setTemplates(tplList);
    setContacts(contactList);

    if (tplList.length > 0) {
      setTemplateId(tplList[0].id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleContact = (contactId: string) => {
    setSelectedContacts((prev) =>
      prev.includes(contactId) ? prev.filter((id) => id !== contactId) : [...prev, contactId]
    );
  };

  const handleSelectAllContacts = () => {
    if (selectedContacts.length === contacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(contacts.map((c) => c.id));
    }
  };

  const handleLaunchCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !templateId || selectedContacts.length === 0) {
      toast.error("Please fill all required fields and select at least 1 contact.");
      return;
    }

    const user = getSessionUser();
    if (!user) {
      toast.error("User session missing.");
      return;
    }

    try {
      const scheduledDate = scheduleType === "later" && scheduledAt ? new Date(scheduledAt) : undefined;
      const status = scheduleType === "later" ? "scheduled" : "completed";

      const newCampaign = await db.createCampaign(user.id, {
        name,
        templateId,
        status,
        scheduledAt: scheduledDate,
      });

      // If launched now, mock out sending logs to the selected contacts
      if (status === "completed") {
        newCampaign.sent = selectedContacts.length;
        newCampaign.delivered = Math.max(0, selectedContacts.length - 1);
        newCampaign.read = Math.max(0, Math.floor(selectedContacts.length * 0.8));
        newCampaign.failed = selectedContacts.length - newCampaign.delivered;

        // Log actions and simulate incoming messages to conversation feeds
        await Promise.all(
          selectedContacts.map(async (contactId) => {
            const contactObj = contacts.find((c) => c.id === contactId);
            if (!contactObj) return;

            // Find or create conversation
            const convs = await db.getConversations(user.id);
            let conv = convs.find((cv) => cv.contactId === contactId);

            const selectedTpl = templates.find((t) => t.id === templateId);
            const templateText = selectedTpl
              ? selectedTpl.content.replace("{{1}}", contactObj.name)
              : "Welcome broadcast";

            if (conv) {
              await db.createMessage(user.id, {
                conversationId: conv.id,
                sender: "agent",
                message: templateText,
                messageType: "template",
                status: "read",
              });
            }
          })
        );
      }

      await db.createLog({
        userId: user.id,
        action: `Launched Campaign "${name}" to ${selectedContacts.length} recipients`,
        entity: "Campaign",
      });

      toast.success(
        scheduleType === "later"
          ? "Campaign scheduled successfully."
          : "Campaign broadcast sent successfully."
      );
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to create campaign.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Campaign Broadcasts</h1>
          <p className="text-sm text-zinc-400">Launch bulk messaging broadcasts to segmented lists of contacts.</p>
        </div>
        <button
          onClick={() => {
            setName("");
            setSelectedContacts([]);
            setScheduleType("now");
            setScheduledAt("");
            setIsModalOpen(true);
          }}
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold text-sm transition hover:brightness-110 flex items-center justify-center gap-2 shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Campaigns Listing */}
      {campaigns.length === 0 ? (
        <div className="h-64 rounded-2xl border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center p-6 text-center">
          <Megaphone className="w-10 h-10 text-zinc-600 mb-3" />
          <h3 className="text-sm font-semibold text-zinc-300">No campaigns launched</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs">
            Start a bulk broadcast with WhatsApp templates to engage your audiences.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {campaigns.map((camp) => {
            const hasSent = camp.sent > 0;
            const deliveryRate = hasSent ? Math.round((camp.delivered / camp.sent) * 100) : 0;
            const readRate = hasSent ? Math.round((camp.read / camp.sent) * 100) : 0;

            return (
              <div
                key={camp.id}
                className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 hover:border-white/10 transition flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-sm">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-zinc-200">{camp.name}</h3>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold border capitalize ${
                        camp.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                      }`}
                    >
                      {camp.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate flex items-center gap-2">
                    <FileCode className="w-3.5 h-3.5 text-zinc-500" />
                    Template: <span className="text-zinc-300 font-medium">{camp.template?.name || "welcome_onboarding"}</span>
                  </p>
                  <span className="text-[10px] text-zinc-500 block">
                    Created {new Date(camp.createdAt).toLocaleDateString()}
                    {camp.scheduledAt && ` • Scheduled: ${new Date(camp.scheduledAt).toLocaleString()}`}
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-8 border-t lg:border-t-0 pt-4 lg:pt-0 border-white/5">
                  <div className="text-center sm:text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Sent</span>
                    <span className="text-lg font-bold text-white mt-0.5 block">{camp.sent}</span>
                  </div>
                  <div className="text-center sm:text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Delivered</span>
                    <span className="text-lg font-bold text-sky-400 mt-0.5 block">
                      {camp.delivered} <span className="text-[10px] font-normal text-zinc-500">({deliveryRate}%)</span>
                    </span>
                  </div>
                  <div className="text-center sm:text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Read</span>
                    <span className="text-lg font-bold text-teal-400 mt-0.5 block">
                      {camp.read} <span className="text-[10px] font-normal text-zinc-500">({readRate}%)</span>
                    </span>
                  </div>
                  <div className="text-center sm:text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Failed</span>
                    <span className="text-lg font-bold text-red-400 mt-0.5 block">{camp.failed}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Campaign Builder Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-zinc-950 border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-emerald-400" /> Create Campaign Broadcast
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLaunchCampaign} className="space-y-4 overflow-y-auto flex-1 pr-1">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                  placeholder="e.g. Black Friday Launch Blast"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    WhatsApp HSM Template *
                  </label>
                  <select
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                  >
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} ({tpl.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Scheduling Option
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setScheduleType("now")}
                      className={`flex-1 h-10 rounded-xl text-xs font-semibold transition border ${
                        scheduleType === "now"
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "bg-white/[0.01] border-white/5 text-zinc-400 hover:text-white"
                      }`}
                    >
                      Send Instantly
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleType("later")}
                      className={`flex-1 h-10 rounded-xl text-xs font-semibold transition border ${
                        scheduleType === "later"
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "bg-white/[0.01] border-white/5 text-zinc-400 hover:text-white"
                      }`}
                    >
                      Schedule Later
                    </button>
                  </div>
                </div>
              </div>

              {scheduleType === "later" && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Scheduled Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                  />
                </div>
              )}

              {/* Contacts Selection List */}
              <div className="border border-white/5 rounded-2xl p-4 bg-white/[0.005] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> Recipient Contacts ({selectedContacts.length} selected)
                  </span>
                  <button
                    type="button"
                    onClick={handleSelectAllContacts}
                    className="text-[10px] text-emerald-400 hover:underline font-bold"
                  >
                    {selectedContacts.length === contacts.length ? "Deselect All" : "Select All"}
                  </button>
                </div>

                <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                  {contacts.map((c) => {
                    const isSelected = selectedContacts.includes(c.id);
                    return (
                      <div
                        key={c.id}
                        onClick={() => handleToggleContact(c.id)}
                        className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer border transition text-xs ${
                          isSelected
                            ? "bg-white/[0.03] border-emerald-500/30 text-white"
                            : "bg-white/[0.005] border-white/5 text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold">{c.name}</span>
                          <span className="text-[10px] text-zinc-500 font-mono mt-0.5">{c.phone}</span>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                            isSelected
                              ? "bg-emerald-500 border-emerald-500 text-black"
                              : "border-white/20 bg-transparent"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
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
                  <Play className="w-4 h-4" />
                  {scheduleType === "later" ? "Schedule Broadcast" : "Launch Broadcast Now"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
