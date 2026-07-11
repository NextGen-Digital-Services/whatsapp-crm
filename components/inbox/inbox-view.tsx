"use client";

import React, { useState, useEffect, useRef } from "react";
import { db, Conversation, Message, Contact, Template, User } from "@/lib/db";
import {
  Search,
  Send,
  UserPlus,
  Paperclip,
  Smile,
  FileCode,
  Check,
  CheckCheck,
  MoreVertical,
  Activity,
  Image as ImageIcon,
  FileText,
  User as UserIcon,
  Tag,
  MessageSquare,
  Sparkles,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

export default function InboxView() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [agents, setAgents] = useState<User[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);

  // Search/Filters
  const [search, setSearch] = useState("");

  // Input states
  const [inputMsg, setInputMsg] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);
  const [typing, setTyping] = useState(false);

  // File/Media uploads
  const [selectedFileType, setSelectedFileType] = useState<"text" | "image" | "pdf">("text");

  const feedRef = useRef<HTMLDivElement>(null);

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

  const loadInitialData = async () => {
    try {
      const user = getSessionUser();
      if (!user) return;

      const convs = await db.getConversations(user.id);
      console.log("Inbox query results - conversations loaded:", JSON.stringify(convs, null, 2));

      const userList = await db.getUsers();
      const tpls = await db.getTemplates(user.id);

      setConversations(convs);
      setAgents(userList);
      setTemplates(tpls);

      if (convs.length > 0 && !activeConv) {
        handleSelectConv(convs[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Poll server for incoming webhook messages to synchronize client-side localStorage state
  useEffect(() => {
    const user = getSessionUser();
    if (!user) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/webhooks/whatsapp?sync=true");
        if (res.ok) {
          const { items } = await res.json();
          if (items && items.length > 0) {
            console.log("--- WEBHOOK EVENT RECEIVED FOR SYNC ---", items);
            let needsRefresh = false;

            for (const item of items) {
              console.log("Processing webhook message item:", item);

              // Find or create Contact
              const contactsList = await db.getContacts(user.id);
              let contact = contactsList.find((c) => c.phone === item.fromPhone || c.phone === `+${item.fromPhone}`);
              if (!contact) {
                contact = await db.createContact(user.id, {
                  name: item.fromName,
                  phone: item.fromPhone.startsWith("+") ? item.fromPhone : `+${item.fromPhone}`,
                  notes: "Auto-created via incoming WhatsApp webhook.",
                  tags: ["New Lead"],
                });
                console.log("Contact created via sync:", JSON.stringify(contact, null, 2));
              }

              // Find or create Conversation
              let convs = await db.getConversations(user.id);
              let conv = convs.find((c) => c.contactId === contact!.id);
              if (!conv) {
                conv = await db.createConversation(user.id, {
                  contactId: contact.id,
                  lastMessage: item.messageBody,
                });
                console.log("Conversation created via sync:", JSON.stringify(conv, null, 2));
              }

              // Create message
              const newMsg = await db.createMessage(user.id, {
                conversationId: conv.id,
                sender: "contact",
                message: item.messageBody,
                messageType: item.messageType === "text" ? "text" : item.messageType === "image" ? "image" : "pdf",
                status: "sent",
              });
              console.log("Message created via sync:", JSON.stringify(newMsg, null, 2));

              toast.info(`New message from ${item.fromName}`);
              needsRefresh = true;
            }

            if (needsRefresh) {
              // Reload conversations list
              const updatedConvs = await db.getConversations(user.id);
              setConversations(updatedConvs);
              console.log("Inbox refreshed - conversations reloaded:", JSON.stringify(updatedConvs, null, 2));
              
              // If active conversation matches, reload messages
              if (activeConv) {
                const updatedActive = updatedConvs.find((c) => c.id === activeConv.id);
                if (updatedActive) {
                  const msgs = await db.getMessages(user.id, updatedActive.id);
                  setMessages(msgs);
                  console.log(`Inbox refreshed - messages reloaded for conv ${updatedActive.id}:`, JSON.stringify(msgs, null, 2));
                }
              } else if (updatedConvs.length > 0) {
                handleSelectConv(updatedConvs[0]);
              }
            }
          }
        }
      } catch (err) {
        console.error("Failed to sync webhook messages:", err);
      }
    }, 4000); // Check every 4 seconds

    return () => clearInterval(interval);
  }, [activeConv]);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const handleSelectConv = async (conv: Conversation) => {
    const user = getSessionUser();
    if (!user) return;

    setActiveConv(conv);
    const msgs = await db.getMessages(user.id, conv.id);
    console.log(`Inbox query results - messages loaded for conv ${conv.id}:`, JSON.stringify(msgs, null, 2));
    setMessages(msgs);
    await db.markMessagesAsRead(user.id, conv.id);
    
    // Refresh conversations list to update unread badges
    const updatedConvs = await db.getConversations(user.id);
    setConversations(updatedConvs);
  };

  const handleSendMessage = async (type: "text" | "image" | "pdf" | "template" | "document" = "text", customContent?: string) => {
    if (!activeConv) return;
    const user = getSessionUser();
    if (!user) return;
    
    let text = inputMsg.trim();
    let mediaUrl: string | undefined = undefined;

    if (customContent) {
      text = customContent;
    }

    if (type === "image") {
      text = "Sent an image attachment";
      mediaUrl = "https://images.unsplash.com/photo-1579202673506-ca3ce28943ef?w=600";
    } else if (type === "pdf") {
      text = "Sent a PDF invoice document";
      mediaUrl = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
    }

    if (!text && !mediaUrl) return;

    try {
      const newMsg = await db.createMessage(user.id, {
        conversationId: activeConv.id,
        sender: "agent",
        message: text,
        messageType: type,
        status: "sent",
        mediaUrl,
      });
      console.log("Message created via input form:", JSON.stringify(newMsg, null, 2));

      setMessages((prev) => [...prev, newMsg]);
      setInputMsg("");
      setShowTemplates(false);

      // Trigger message state progression (Sent -> Delivered -> Read)
      setTimeout(() => {
        setMessages((prev) =>
          prev.map((m) => (m.id === newMsg.id ? { ...m, status: "delivered" } : m))
        );
      }, 1000);

      setTimeout(() => {
        setMessages((prev) =>
          prev.map((m) => (m.id === newMsg.id ? { ...m, status: "read" } : m))
        );
      }, 2000);

      // Refresh conversations side panel
      const updatedConvs = await db.getConversations(user.id);
      setConversations(updatedConvs);
    } catch (err) {
      toast.error("Failed to send message.");
    }
  };

  const handleInsertTemplate = (tpl: Template) => {
    const populated = tpl.content
      .replace("{{1}}", activeConv?.contact?.name || "Client")
      .replace("{{2}}", "Omni CRM")
      .replace("{{3}}", "tomorrow");
    handleSendMessage("template", populated);
  };

  // Webhook integration simulation (simulate incoming message)
  const handleSimulateIncoming = async () => {
    const user = getSessionUser();
    if (!user) return;

    let targetConv = activeConv;

    if (!targetConv) {
      toast.info("No active conversation. Creating a test contact and conversation...");
      try {
        // Create test contact
        const contactsList = await db.getContacts(user.id);
        let testContact = contactsList.find((c) => c.phone === "+15550009999");
        if (!testContact) {
          testContact = await db.createContact(user.id, {
            name: "John Webhook Test",
            phone: "+15550009999",
            email: "john.test@example.com",
            company: "Webhook Simulator Inc",
            notes: "Created for webhook simulation testing.",
            tags: ["Simulation"],
          });
          console.log("Contact created via simulation:", JSON.stringify(testContact, null, 2));
        }

        // Create test conversation
        let convs = await db.getConversations(user.id);
        let conv = convs.find((c) => c.contactId === testContact!.id);
        if (!conv) {
          conv = await db.createConversation(user.id, {
            contactId: testContact!.id,
            lastMessage: "Conversation initialized.",
          });
          console.log("Conversation created via simulation:", JSON.stringify(conv, null, 2));
        }

        // Add a first system message to conversation
        await db.createMessage(user.id, {
          conversationId: conv.id,
          sender: "system",
          message: "System initialized conversation.",
          messageType: "text",
          status: "read",
        });

        // Update list and activate conversation
        const updatedConvs = await db.getConversations(user.id);
        setConversations(updatedConvs);
        
        targetConv = updatedConvs.find((c) => c.id === conv!.id) || conv;
        setActiveConv(targetConv);
        
        const msgs = await db.getMessages(user.id, targetConv.id);
        setMessages(msgs);
        
        toast.success("Test conversation created successfully.");
      } catch (err) {
        console.error("Simulation initialization failed:", err);
        toast.error("Simulation setup failed.");
        return;
      }
    }

    toast.info("Simulating incoming WhatsApp webhook...");
    setTyping(true);

    setTimeout(async () => {
      setTyping(false);
      try {
        const textOptions = [
          "Awesome! I've received your document.",
          "Can you assign an agent to set up my integrations?",
          "Yes, tomorrow at 3 PM works perfectly for me. See you then!",
          "How do I add my teammates to this workspace?",
        ];
        const randomText = textOptions[Math.floor(Math.random() * textOptions.length)];

        const newMsg = await db.createMessage(user.id, {
          conversationId: targetConv!.id,
          sender: "contact",
          message: randomText,
          messageType: "text",
          status: "sent",
        });
        console.log("Message created via simulation:", JSON.stringify(newMsg, null, 2));

        // Add to active chat feed
        setMessages((prev) => [...prev, newMsg]);

        // Refresh lists
        const updatedConvs = await db.getConversations(user.id);
        setConversations(updatedConvs);
        
        toast.success(`New message from ${targetConv!.contact?.name || "WhatsApp Client"}`);
      } catch (err) {
        console.error(err);
      }
    }, 2500);
  };

  const handleAssignAgent = async (agentId: string) => {
    if (!activeConv) return;
    const user = getSessionUser();
    if (!user) return;
    try {
      // Find contact's active lead if exists to link assignee
      const leads = await db.getLeads(user.id);
      const lead = leads.find((l) => l.contactId === activeConv.contactId);
      if (lead) {
        await db.updateLead(user.id, lead.id, { assignedTo: agentId });
      }
      toast.success("Agent assigned successfully");
    } catch (err) {
      toast.error("Failed to assign agent");
    }
  };

  const filteredConvs = conversations.filter((c) => {
    if (!search) return true;
    const name = c.contact?.name || "Unknown";
    const phone = c.contact?.phone || "";
    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      phone.includes(search)
    );
  });

  return (
    <div className="h-[calc(100vh-8rem)] flex rounded-2xl border border-white/5 bg-zinc-950/20 backdrop-blur-xl overflow-hidden relative">
      {/* 1. Left panel: Conversations list */}
      <div className="w-80 border-r border-white/5 flex flex-col h-full bg-zinc-950/40">
        <div className="p-4 border-b border-white/5 flex flex-col gap-3">
          <h2 className="text-base font-bold text-white flex items-center justify-between">
            <span>Conversations</span>
            <button
              onClick={handleSimulateIncoming}
              className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold hover:bg-emerald-500/20 transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3" />
              Simulate Webhook
            </button>
          </h2>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chat..."
              className="w-full h-8.5 pl-9 pr-3 rounded-lg bg-white/[0.02] border border-white/5 text-xs text-zinc-300 focus:border-emerald-500 focus:outline-none transition"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/5">
          {filteredConvs.length === 0 ? (
            <div className="text-center py-12 text-xs text-zinc-500">No chats found</div>
          ) : (
            filteredConvs.map((conv) => {
              const isActive = activeConv?.id === conv.id;
              return (
                <div
                  key={conv.id}
                  onClick={() => handleSelectConv(conv)}
                  className={`p-4 cursor-pointer transition flex justify-between gap-3 ${
                    isActive ? "bg-white/[0.04]" : "hover:bg-white/[0.01]"
                  }`}
                >
                  <div className="flex gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
                      {conv.contact?.name?.slice(0, 2) || "WA"}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-zinc-200 truncate">
                        {conv.contact?.name}
                      </h4>
                      <p className="text-[10px] text-zinc-500 truncate mt-1">
                        {conv.lastMessage || "No messages yet"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between flex-shrink-0">
                    <span className="text-[9px] text-zinc-500">
                      {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {conv.unreadCount && conv.unreadCount > 0 ? (
                      <span className="w-4 h-4 flex items-center justify-center text-[9px] font-bold bg-emerald-500 text-black rounded-full shadow-sm animate-pulse">
                        {conv.unreadCount}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Center Panel: Message Feed */}
      <div className="flex-1 flex flex-col h-full bg-zinc-950/20">
        {activeConv ? (
          <>
            {/* Header info */}
            <div className="h-14 border-b border-white/5 px-6 flex items-center justify-between bg-zinc-950/40">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-white">{activeConv.contact?.name}</span>
                <span className="text-[10px] text-zinc-500 font-mono">{activeConv.contact?.phone}</span>
              </div>

              <div className="flex items-center gap-2">
                <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
                <select
                  onChange={(e) => handleAssignAgent(e.target.value)}
                  className="bg-transparent text-xs text-zinc-300 hover:text-white border-none p-0 focus:ring-0 focus:outline-none"
                >
                  <option value="" className="bg-zinc-950">Assign Agent</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id} className="bg-zinc-950 text-white">
                      {agent.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Messages Feed list */}
            <div ref={feedRef} className="flex-1 p-6 overflow-y-auto space-y-4">
              {messages.map((msg) => {
                const isAgent = msg.sender === "agent";
                return (
                  <div key={msg.id} className={`flex ${isAgent ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-md p-3.5 rounded-2xl text-xs space-y-2 relative shadow-md ${
                        isAgent
                          ? "bg-gradient-to-tr from-emerald-600 to-teal-500 text-white rounded-tr-none"
                          : "bg-white/[0.03] border border-white/5 text-zinc-200 rounded-tl-none"
                      }`}
                    >
                      {msg.mediaUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-white/10 max-h-48 bg-zinc-900">
                          {msg.messageType === "image" ? (
                            <img src={msg.mediaUrl} alt="attachment" className="w-full h-auto object-cover" />
                          ) : (
                            <div className="p-3 flex items-center gap-2 text-zinc-300 hover:underline">
                              <FileText className="w-5 h-5 text-red-400" />
                              <span>invoice_attachment.pdf</span>
                            </div>
                          )}
                        </div>
                      )}

                      <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>

                      <div className="flex items-center justify-end gap-1.5 text-[9px] text-white/50">
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {isAgent && (
                          <span>
                            {msg.status === "read" ? (
                              <CheckCheck className="w-3 h-3 text-sky-400" />
                            ) : msg.status === "delivered" ? (
                              <CheckCheck className="w-3 h-3 text-white/40" />
                            ) : (
                              <Check className="w-3 h-3 text-white/40" />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.03] border border-white/5 p-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Templates Drawer */}
            {showTemplates && (
              <div className="mx-6 mb-2 p-3 bg-zinc-950 border border-white/5 rounded-2xl space-y-2 max-h-40 overflow-y-auto">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block px-1">
                  Insert WhatsApp HSM Template
                </span>
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => handleInsertTemplate(tpl)}
                    className="w-full text-left p-2 rounded-lg bg-white/[0.01] hover:bg-white/[0.05] border border-white/5 text-[11px] text-zinc-300 transition flex items-center justify-between"
                  >
                    <span className="font-semibold">{tpl.name}</span>
                    <span className="text-[9px] text-zinc-500 truncate max-w-xs">{tpl.content}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Input Composer toolbar */}
            <div className="p-4 border-t border-white/5 bg-zinc-950/40 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowTemplates(!showTemplates)}
                  title="WhatsApp Templates"
                  className={`p-2 rounded-xl border transition ${
                    showTemplates ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-white/[0.02] text-zinc-400 border-white/5 hover:text-white"
                  }`}
                >
                  <FileCode className="w-4.5 h-4.5" />
                </button>

                <button
                  onClick={() => handleSendMessage("image")}
                  title="Send Image Attachment"
                  className="p-2 rounded-xl bg-white/[0.02] border border-white/5 text-zinc-400 hover:text-white transition"
                >
                  <ImageIcon className="w-4.5 h-4.5" />
                </button>

                <button
                  onClick={() => handleSendMessage("pdf")}
                  title="Send PDF Invoice"
                  className="p-2 rounded-xl bg-white/[0.02] border border-white/5 text-zinc-400 hover:text-white transition"
                >
                  <FileText className="w-4.5 h-4.5" />
                </button>
              </div>

              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage("text")}
                placeholder="Type WhatsApp message..."
                className="flex-1 h-10 px-4 rounded-xl bg-white/[0.02] border border-white/5 text-sm text-zinc-300 focus:border-emerald-500 focus:outline-none transition"
              />

              <button
                onClick={() => handleSendMessage("text")}
                className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black flex items-center justify-center transition hover:brightness-110 active:scale-95"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-zinc-500">
            <MessageSquare className="w-10 h-10 text-zinc-700 mb-3" />
            <h3 className="text-sm font-semibold text-zinc-400">Select a chat to begin</h3>
          </div>
        )}
      </div>

      {/* 3. Right Panel: Contact details */}
      {activeConv && activeConv.contact && (
        <div className="w-72 border-l border-white/5 bg-zinc-950/40 p-6 space-y-6 hidden lg:block overflow-y-auto">
          <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-white/5">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-black flex items-center justify-center font-bold text-lg uppercase shadow-md">
              {activeConv.contact.name?.slice(0, 2) || "WA"}
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">{activeConv.contact.name}</h3>
              <span className="text-[10px] text-zinc-500">{activeConv.contact.company || "No Company"}</span>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider">
                WhatsApp Phone
              </span>
              <span className="text-zinc-300 font-mono mt-1 block flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-zinc-500" />
                {activeConv.contact.phone}
              </span>
            </div>

            {activeConv.contact.email && (
              <div>
                <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider">
                  Email Address
                </span>
                <span className="text-zinc-300 mt-1 block">{activeConv.contact.email}</span>
              </div>
            )}

            {activeConv.contact.tags && activeConv.contact.tags.length > 0 && (
              <div>
                <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider mb-1.5">
                  Assigned Tags
                </span>
                <div className="flex flex-wrap gap-1">
                  {activeConv.contact.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded bg-white/5 text-zinc-400 border border-white/5 text-[9px] font-semibold"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeConv.contact.notes && (
              <div className="pt-2">
                <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider mb-1.5">
                  Contact Notes
                </span>
                <p className="p-3 rounded-xl bg-white/[0.01] border border-white/5 text-zinc-400 leading-relaxed">
                  {activeConv.contact.notes}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
