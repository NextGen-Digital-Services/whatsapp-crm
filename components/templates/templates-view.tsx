"use client";

import React, { useState, useEffect } from "react";
import { db, Template } from "@/lib/db";
import { Search, Plus, Edit2, Trash2, X, FileCode, Check, HelpCircle } from "lucide-react";
import { toast } from "sonner";

export default function TemplatesView() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("UTILITY");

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

  const loadTemplates = async () => {
    const user = getSessionUser();
    if (!user) return;
    const list = await db.getTemplates(user.id);
    setTemplates(list);
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleOpenCreate = () => {
    setEditingTemplate(null);
    setName("");
    setContent("");
    setCategory("UTILITY");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tpl: Template) => {
    setEditingTemplate(tpl);
    setName(tpl.name);
    setContent(tpl.content);
    setCategory(tpl.category);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !content) {
      toast.error("Name and Content are required.");
      return;
    }

    const user = getSessionUser();
    if (!user) {
      toast.error("User session missing.");
      return;
    }

    try {
      if (editingTemplate) {
        await db.updateTemplate(user.id, editingTemplate.id, { name, content, category });
        toast.success("Template updated successfully.");
      } else {
        await db.createTemplate(user.id, { name, content, category });
        toast.success("Template created successfully.");
      }
      setIsModalOpen(false);
      loadTemplates();
    } catch (err: any) {
      toast.error(err.message || "Failed to save template.");
    }
  };

  const handleDelete = async (id: string) => {
    const user = getSessionUser();
    if (!user) return;
    if (confirm("Are you sure you want to delete this template?")) {
      await db.deleteTemplate(user.id, id);
      toast.success("Template deleted successfully.");
      loadTemplates();
    }
  };

  // Filter templates
  const filteredTemplates = templates.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.content.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory ? t.category === selectedCategory : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">WhatsApp Templates</h1>
          <p className="text-sm text-zinc-400">Design and manage HSM (Highly Structured Message) pre-approved templates.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold text-sm transition hover:brightness-110 flex items-center justify-center gap-2 shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Template
        </button>
      </div>

      {/* Filter and search */}
      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-xl flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by template name or content..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.02] border border-white/5 text-sm text-zinc-300 focus:border-emerald-500 focus:outline-none transition"
          />
        </div>

        <div className="flex gap-1.5 items-center">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1.5 rounded-lg text-xs transition ${
              selectedCategory === null
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-white/[0.02] text-zinc-400 border border-white/5 hover:text-white"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setSelectedCategory("UTILITY")}
            className={`px-3 py-1.5 rounded-lg text-xs transition ${
              selectedCategory === "UTILITY"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-white/[0.02] text-zinc-400 border border-white/5 hover:text-white"
            }`}
          >
            Utility
          </button>
          <button
            onClick={() => setSelectedCategory("MARKETING")}
            className={`px-3 py-1.5 rounded-lg text-xs transition ${
              selectedCategory === "MARKETING"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-white/[0.02] text-zinc-400 border border-white/5 hover:text-white"
            }`}
          >
            Marketing
          </button>
        </div>
      </div>

      {/* Grid List */}
      {filteredTemplates.length === 0 ? (
        <div className="h-64 rounded-2xl border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center p-6 text-center">
          <FileCode className="w-10 h-10 text-zinc-600 mb-3" />
          <h3 className="text-sm font-semibold text-zinc-300">No templates found</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs">
            Create pre-approved HSM templates to use in campaigns and responses.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-5 rounded-2xl bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 transition duration-300 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                    tpl.category === "MARKETING"
                      ? "bg-pink-500/10 text-pink-400 border-pink-500/20"
                      : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                  }`}>
                    {tpl.category}
                  </span>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEdit(tpl)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(tpl.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-semibold text-zinc-200 group-hover:text-white transition text-xs">
                  {tpl.name}
                </h3>

                <p className="text-xs text-zinc-400 bg-white/[0.01] border border-white/5 rounded-xl p-3 leading-relaxed font-mono whitespace-pre-wrap">
                  {tpl.content}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-zinc-500 flex items-center gap-1.5">
                <HelpCircle className="w-3 h-3 text-zinc-500" />
                <span>Use variables like <code className="text-zinc-300 font-bold">&#123;&#123;1&#125;&#125;</code> for names</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-zinc-950 border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg font-bold text-white">
                {editingTemplate ? "Edit Template" : "Create New HSM Template"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s+/g, "_"))}
                    className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                    placeholder="e.g. welcome_broadcast"
                  />
                  <span className="text-[9px] text-zinc-500 mt-1 block">Lower-case and underscores only</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300"
                  >
                    <option value="UTILITY">Utility (Reminders, Alerts)</option>
                    <option value="MARKETING">Marketing (Offers, Sales)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Body Content *
                </label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-32 p-3 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition resize-none text-zinc-300 leading-relaxed font-mono"
                  placeholder="Hello {{1}}, welcome to {{2}}! Your invoice number {{3}} has been created."
                />
                <span className="text-[10px] text-zinc-500 mt-1.5 block leading-normal">
                  Inject parameters using double curly braces sequentially: <code className="text-zinc-400 font-bold">&#123;&#123;1&#125;&#125;</code> (name), <code className="text-zinc-400 font-bold">&#123;&#123;2&#125;&#125;</code> (brand/detail).
                </span>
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
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
