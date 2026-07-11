"use client";

import React, { useState, useEffect } from "react";
import { db, Contact } from "@/lib/db";
import { Search, Plus, Mail, Phone, Building, Tag, FileText, Edit2, Trash2, X, PlusCircle, Check, Users } from "lucide-react";
import { toast } from "sonner";

export default function ContactsView() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [tagsInput, setTagsInput] = useState("");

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

  const loadContacts = async () => {
    const user = getSessionUser();
    if (!user) return;
    const list = await db.getContacts(user.id);
    setContacts(list);
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const handleOpenCreate = () => {
    setEditingContact(null);
    setName("");
    setPhone("");
    setEmail("");
    setCompany("");
    setNotes("");
    setTagsInput("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (contact: Contact) => {
    setEditingContact(contact);
    setName(contact.name);
    setPhone(contact.phone);
    setEmail(contact.email || "");
    setCompany(contact.company || "");
    setNotes(contact.notes || "");
    setTagsInput(contact.tags?.join(", ") || "");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      toast.error("Name and Phone are required.");
      return;
    }

    const user = getSessionUser();
    if (!user) {
      toast.error("User session missing.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    try {
      if (editingContact) {
        await db.updateContact(user.id, editingContact.id, {
          name,
          phone,
          email,
          company,
          notes,
          tags,
        });
        toast.success("Contact updated successfully.");
      } else {
        await db.createContact(user.id, {
          name,
          phone,
          email,
          company,
          notes,
          tags,
        });
        toast.success("Contact created successfully.");
      }
      setIsModalOpen(false);
      loadContacts();
    } catch (err: any) {
      toast.error(err.message || "Failed to save contact.");
    }
  };

  const handleDelete = async (id: string) => {
    const user = getSessionUser();
    if (!user) return;
    if (confirm("Are you sure you want to delete this contact?")) {
      await db.deleteContact(user.id, id);
      toast.success("Contact deleted successfully.");
      loadContacts();
    }
  };

  // Get unique tags for filter
  const allTags = Array.from(new Set(contacts.flatMap((c) => c.tags || [])));

  // Filter contacts
  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
      (c.company && c.company.toLowerCase().includes(search.toLowerCase()));

    const matchesTag = selectedTag ? c.tags?.includes(selectedTag) : true;

    return matchesSearch && matchesTag;
  });

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Contacts</h1>
          <p className="text-sm text-zinc-400">Manage, search, and segment your WhatsApp leads and clients.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold text-sm transition hover:brightness-110 flex items-center justify-center gap-2 shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Contact
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-xl flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, or company..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.02] border border-white/5 text-sm text-zinc-300 focus:border-emerald-500 focus:outline-none transition"
          />
        </div>

        {/* Tags filters */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-xs text-zinc-500 mr-1.5 flex items-center gap-1">
            <Tag className="w-3 h-3" /> Filter by:
          </span>
          <button
            onClick={() => setSelectedTag(null)}
            className={`px-3 py-1 rounded-lg text-xs transition ${
              selectedTag === null
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-white/[0.02] text-zinc-400 border border-white/5 hover:text-white"
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1 rounded-lg text-xs transition ${
                selectedTag === tag
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-white/[0.02] text-zinc-400 border border-white/5 hover:text-white"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Contacts List Grid */}
      {filteredContacts.length === 0 ? (
        <div className="h-64 rounded-2xl border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center p-6 text-center">
          <Users className="w-10 h-10 text-zinc-600 mb-3 animate-pulse" />
          <h3 className="text-sm font-semibold text-zinc-300">No contacts found</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs">
            Try adjusting your search criteria or add a new contact to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContacts.map((contact) => (
            <div
              key={contact.id}
              className="p-5 rounded-2xl bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 transition duration-300 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-zinc-200 group-hover:text-white transition">
                    {contact.name}
                  </h3>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEdit(contact)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(contact.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-500/80" />
                    <span>{contact.phone}</span>
                  </div>
                  {contact.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-teal-500/80" />
                      <span className="truncate">{contact.email}</span>
                    </div>
                  )}
                  {contact.company && (
                    <div className="flex items-center gap-2">
                      <Building className="w-3.5 h-3.5 text-indigo-500/80" />
                      <span>{contact.company}</span>
                    </div>
                  )}
                </div>

                {contact.notes && (
                  <p className="text-xs text-zinc-500 bg-white/[0.01] border border-white/5 rounded-xl p-2.5 line-clamp-2">
                    {contact.notes}
                  </p>
                )}
              </div>

              {contact.tags && contact.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-4 pt-3 border-t border-white/5">
                  {contact.tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/5 text-zinc-400 border border-white/5"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-zinc-950 border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-lg font-bold text-white">
                {editingContact ? "Edit Contact" : "Add New Contact"}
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
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
                    placeholder="Sarah Connor"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    WhatsApp Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
                    placeholder="+15551234567"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
                    placeholder="sarah@skynet.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Company
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
                    placeholder="Resistance Corp"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition"
                  placeholder="Hot Lead, Tech, Developer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-24 p-3 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition resize-none"
                  placeholder="Add custom notes..."
                />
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
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
