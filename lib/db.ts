import { PrismaClient } from "@prisma/client";

// Global declaration for Prisma in development
const globalForPrisma = global as unknown as { prisma: PrismaClient | null };
const isRealDb = typeof window === "undefined" && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost");

export const prisma = isRealDb
  ? (globalForPrisma.prisma || new PrismaClient())
  : null;

export const hasDbConfig = () => {
  return !!process.env.DATABASE_URL;
};

// Types corresponding to Prisma Schema
export type Role = "SUPER_ADMIN" | "ADMIN" | "AGENT";
export type LeadStatus = "new" | "contacted" | "follow_up" | "interested" | "converted" | "closed";
export type MessageType = "text" | "image" | "pdf" | "document" | "template";
export type MessageStatus = "sent" | "delivered" | "read" | "failed";
export type CampaignStatus = "draft" | "scheduled" | "sending" | "completed" | "failed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
  teamId?: string;
}

export interface Team {
  id: string;
  name: string;
  createdAt: Date;
}

export interface Contact {
  id: string;
  ownerId: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
}

export interface Lead {
  id: string;
  ownerId: string;
  contactId: string;
  assignedTo?: string;
  status: LeadStatus;
  source?: string;
  createdAt: Date;
  updatedAt: Date;
  contact?: Contact;
  agent?: User;
}

export interface Conversation {
  id: string;
  ownerId: string;
  contactId: string;
  lastMessage?: string;
  updatedAt: Date;
  contact?: Contact;
  unreadCount?: number;
}

export interface Message {
  id: string;
  ownerId: string;
  conversationId: string;
  sender: "system" | "agent" | "contact";
  message: string;
  messageType: MessageType;
  status: MessageStatus;
  mediaUrl?: string;
  createdAt: Date;
}

export interface Template {
  id: string;
  ownerId: string;
  name: string;
  content: string;
  category: string;
}

export interface Campaign {
  id: string;
  ownerId: string;
  name: string;
  templateId: string;
  status: CampaignStatus;
  scheduledAt?: Date;
  createdAt: Date;
  template?: Template;
  // Stats
  sent: number;
  delivered: number;
  read: number;
  failed: number;
}

export interface Automation {
  id: string;
  ownerId: string;
  name: string;
  triggerType: string;
  actionType: string;
  isActive: boolean;
}

export interface ActivityLog {
  id: string;
  userId?: string;
  action: string;
  entity: string;
  createdAt: Date;
  user?: User;
}

// Initial Mock Data
const initialUsers: User[] = [
  {
    id: "user-1",
    name: "Sarah Connor",
    email: "sarah@example.com",
    role: "SUPER_ADMIN",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
    teamId: "team-1",
  },
  {
    id: "user-2",
    name: "John Doe",
    email: "john@example.com",
    role: "ADMIN",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    createdAt: new Date("2026-01-02"),
    updatedAt: new Date("2026-01-02"),
    teamId: "team-1",
  },
  {
    id: "user-3",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "AGENT",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
    createdAt: new Date("2026-01-03"),
    updatedAt: new Date("2026-01-03"),
    teamId: "team-1",
  },
];

const initialTeams: Team[] = [
  { id: "team-1", name: "Alpha Squad", createdAt: new Date("2026-01-01") },
];

const initialContacts: Contact[] = [
  {
    id: "contact-1",
    ownerId: "user-3",
    name: "Fahad Khan",
    phone: "+919876543210",
    email: "fahad@example.com",
    company: "NextGen Digital",
    notes: "Requires WhatsApp automated onboarding. High priority.",
    createdAt: new Date("2026-07-01"),
    updatedAt: new Date("2026-07-01"),
    tags: ["Hot Lead", "Tech"],
  },
  {
    id: "contact-2",
    ownerId: "user-2",
    name: "Alice Smith",
    phone: "+15551234567",
    email: "alice@example.com",
    company: "Acme Corp",
    notes: "Inquired about bulk broadcast packages.",
    createdAt: new Date("2026-07-02"),
    updatedAt: new Date("2026-07-02"),
    tags: ["Bulk Sender", "US"],
  },
  {
    id: "contact-3",
    ownerId: "user-3",
    name: "Bob Johnson",
    phone: "+442079460192",
    email: "bob@example.com",
    company: "Linear Inc",
    notes: "Follow up scheduled next Tuesday.",
    createdAt: new Date("2026-07-03"),
    updatedAt: new Date("2026-07-03"),
    tags: ["Follow Up"],
  },
  {
    id: "contact-4",
    ownerId: "user-3",
    name: "Clara Oswald",
    phone: "+447700900077",
    email: "clara@tardis.org",
    company: "Time Ventures",
    notes: "Wants API documentation sent via PDF.",
    createdAt: new Date("2026-07-04"),
    updatedAt: new Date("2026-07-04"),
    tags: ["Developer", "UK"],
  },
];

const initialLeads: Lead[] = [
  {
    id: "lead-1",
    ownerId: "user-3",
    contactId: "contact-1",
    assignedTo: "user-3",
    status: "interested",
    source: "Google Ads",
    createdAt: new Date("2026-07-01"),
    updatedAt: new Date("2026-07-05"),
  },
  {
    id: "lead-2",
    ownerId: "user-2",
    contactId: "contact-2",
    assignedTo: "user-2",
    status: "new",
    source: "Referral",
    createdAt: new Date("2026-07-02"),
    updatedAt: new Date("2026-07-02"),
  },
  {
    id: "lead-3",
    ownerId: "user-3",
    contactId: "contact-3",
    assignedTo: "user-3",
    status: "follow_up",
    source: "Direct Web",
    createdAt: new Date("2026-07-03"),
    updatedAt: new Date("2026-07-06"),
  },
];

const initialConversations: Conversation[] = [
  {
    id: "conv-1",
    ownerId: "user-3",
    contactId: "contact-1",
    lastMessage: "I would love to learn more about the pricing structure.",
    updatedAt: new Date("2026-07-11T14:45:00Z"),
  },
  {
    id: "conv-2",
    ownerId: "user-2",
    contactId: "contact-2",
    lastMessage: "Can we start sending broadcasts immediately?",
    updatedAt: new Date("2026-07-11T12:30:00Z"),
  },
  {
    id: "conv-3",
    ownerId: "user-3",
    contactId: "contact-3",
    lastMessage: "Thanks, talk to you next Tuesday.",
    updatedAt: new Date("2026-07-10T10:00:00Z"),
  },
];

const initialMessages: Message[] = [
  {
    id: "msg-1-1",
    ownerId: "user-3",
    conversationId: "conv-1",
    sender: "contact",
    message: "Hi, I am interested in your WhatsApp CRM solution.",
    messageType: "text",
    status: "read",
    createdAt: new Date("2026-07-11T14:40:00Z"),
  },
  {
    id: "msg-1-2",
    ownerId: "user-3",
    conversationId: "conv-1",
    sender: "agent",
    message: "Hello Fahad! Thanks for reaching out. What kind of workflow are you trying to build?",
    messageType: "text",
    status: "read",
    createdAt: new Date("2026-07-11T14:42:00Z"),
  },
  {
    id: "msg-1-3",
    ownerId: "user-3",
    conversationId: "conv-1",
    sender: "contact",
    message: "I would love to learn more about the pricing structure.",
    messageType: "text",
    status: "read",
    createdAt: new Date("2026-07-11T14:45:00Z"),
  },
  {
    id: "msg-2-1",
    ownerId: "user-2",
    conversationId: "conv-2",
    sender: "contact",
    message: "Can we start sending broadcasts immediately?",
    messageType: "text",
    status: "read",
    createdAt: new Date("2026-07-11T12:30:00Z"),
  },
  {
    id: "msg-3-1",
    ownerId: "user-3",
    conversationId: "conv-3",
    sender: "agent",
    message: "Let's connect next Tuesday at 3 PM BST.",
    messageType: "text",
    status: "read",
    createdAt: new Date("2026-07-10T09:55:00Z"),
  },
  {
    id: "msg-3-2",
    ownerId: "user-3",
    conversationId: "conv-3",
    sender: "contact",
    message: "Thanks, talk to you next Tuesday.",
    messageType: "text",
    status: "read",
    createdAt: new Date("2026-07-10T10:00:00Z"),
  },
];

const initialTemplates: Template[] = [
  {
    id: "tpl-1",
    ownerId: "user-3",
    name: "welcome_onboarding",
    content: "Hello {{1}}, welcome to {{2}}! We are thrilled to have you. Click below to verify your account.",
    category: "UTILITY",
  },
  {
    id: "tpl-2",
    ownerId: "user-3",
    name: "payment_reminder",
    content: "Hi {{1}}, this is a gentle reminder that your invoice of {{2}} is due on {{3}}.",
    category: "UTILITY",
  },
  {
    id: "tpl-3",
    ownerId: "user-2",
    name: "marketing_launch",
    content: "Hey {{1}}! Get ready for our biggest sale of the summer! Use code SUMMER20 for 20% off all plans.",
    category: "MARKETING",
  },
];

const initialCampaigns: Campaign[] = [
  {
    id: "camp-1",
    ownerId: "user-3",
    name: "Welcome Onboarding Blast",
    templateId: "tpl-1",
    status: "completed",
    createdAt: new Date("2026-07-05"),
    sent: 150,
    delivered: 148,
    read: 132,
    failed: 2,
  },
  {
    id: "camp-2",
    ownerId: "user-2",
    name: "Summer Sale 2026 Promo",
    templateId: "tpl-3",
    status: "scheduled",
    scheduledAt: new Date("2026-07-15T09:00:00Z"),
    createdAt: new Date("2026-07-10"),
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
  },
];

const initialAutomations: Automation[] = [
  {
    id: "auto-1",
    ownerId: "user-3",
    name: "Welcome Message on Lead Creation",
    triggerType: "lead_created",
    actionType: "send_welcome_message",
    isActive: true,
  },
  {
    id: "auto-2",
    ownerId: "user-2",
    name: "24-Hour Follow-up Reminder",
    triggerType: "no_reply_24h",
    actionType: "send_followup",
    isActive: true,
  },
];

const initialLogs: ActivityLog[] = [
  {
    id: "log-1",
    userId: "user-3",
    action: "Assigned Lead to Sarah Connor",
    entity: "Lead #1",
    createdAt: new Date("2026-07-11T10:00:00Z"),
  },
  {
    id: "log-2",
    userId: "user-2",
    action: "Created Template 'welcome_onboarding'",
    entity: "Template",
    createdAt: new Date("2026-07-11T09:00:00Z"),
  },
];

class LocalDB {
  private cache: {
    users: User[];
    teams: Team[];
    contacts: Contact[];
    leads: Lead[];
    conversations: Conversation[];
    messages: Message[];
    templates: Template[];
    campaigns: Campaign[];
    automations: Automation[];
    logs: ActivityLog[];
  };

  constructor() {
    this.cache = {
      users: [...initialUsers],
      teams: [...initialTeams],
      contacts: [...initialContacts],
      leads: [...initialLeads],
      conversations: [...initialConversations],
      messages: [...initialMessages],
      templates: [...initialTemplates],
      campaigns: [...initialCampaigns],
      automations: [...initialAutomations],
      logs: [...initialLogs],
    };
    this.loadFromStorage();
  }

  private loadFromStorage() {
    if (typeof window === "undefined") return;
    try {
      const u = localStorage.getItem("crm_users");
      const t = localStorage.getItem("crm_teams");
      const c = localStorage.getItem("crm_contacts");
      const l = localStorage.getItem("crm_leads");
      const cv = localStorage.getItem("crm_conversations");
      const m = localStorage.getItem("crm_messages");
      const tp = localStorage.getItem("crm_templates");
      const cp = localStorage.getItem("crm_campaigns");
      const a = localStorage.getItem("crm_automations");
      const lg = localStorage.getItem("crm_logs");

      if (u) this.cache.users = JSON.parse(u).map((x: any) => ({ ...x, createdAt: new Date(x.createdAt), updatedAt: new Date(x.updatedAt) }));
      if (t) this.cache.teams = JSON.parse(t).map((x: any) => ({ ...x, createdAt: new Date(x.createdAt) }));
      if (c) this.cache.contacts = JSON.parse(c).map((x: any) => ({ ...x, createdAt: new Date(x.createdAt), updatedAt: new Date(x.updatedAt) }));
      if (l) this.cache.leads = JSON.parse(l).map((x: any) => ({ ...x, createdAt: new Date(x.createdAt), updatedAt: new Date(x.updatedAt) }));
      if (cv) this.cache.conversations = JSON.parse(cv).map((x: any) => ({ ...x, updatedAt: new Date(x.updatedAt) }));
      if (m) this.cache.messages = JSON.parse(m).map((x: any) => ({ ...x, createdAt: new Date(x.createdAt) }));
      if (tp) this.cache.templates = JSON.parse(tp);
      if (cp) this.cache.campaigns = JSON.parse(cp).map((x: any) => ({ ...x, createdAt: new Date(x.createdAt), scheduledAt: x.scheduledAt ? new Date(x.scheduledAt) : undefined }));
      if (a) this.cache.automations = JSON.parse(a);
      if (lg) this.cache.logs = JSON.parse(lg).map((x: any) => ({ ...x, createdAt: new Date(x.createdAt) }));
    } catch (err) {
      console.error("Failed to load local DB: ", err);
    }
  }

  private saveToStorage() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("crm_users", JSON.stringify(this.cache.users));
      localStorage.setItem("crm_teams", JSON.stringify(this.cache.teams));
      localStorage.setItem("crm_contacts", JSON.stringify(this.cache.contacts));
      localStorage.setItem("crm_leads", JSON.stringify(this.cache.leads));
      localStorage.setItem("crm_conversations", JSON.stringify(this.cache.conversations));
      localStorage.setItem("crm_messages", JSON.stringify(this.cache.messages));
      localStorage.setItem("crm_templates", JSON.stringify(this.cache.templates));
      localStorage.setItem("crm_campaigns", JSON.stringify(this.cache.campaigns));
      localStorage.setItem("crm_automations", JSON.stringify(this.cache.automations));
      localStorage.setItem("crm_logs", JSON.stringify(this.cache.logs));
    } catch (err) {
      console.error("Failed to save local DB: ", err);
    }
  }

  // --- Multi-Tenant CRUD Methods ---
  async getUsers(): Promise<User[]> {
    return this.cache.users;
  }

  async getTeams(): Promise<Team[]> {
    return this.cache.teams;
  }

  async getContacts(ownerId: string): Promise<Contact[]> {
    return this.cache.contacts.filter((x) => x.ownerId === ownerId);
  }

  async createContact(ownerId: string, data: Omit<Contact, "id" | "ownerId" | "createdAt" | "updatedAt">): Promise<Contact> {
    const contact: Contact = {
      ...data,
      id: "contact-" + Math.random().toString(36).substr(2, 9),
      ownerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.cache.contacts.unshift(contact);
    this.saveToStorage();
    return contact;
  }

  async updateContact(ownerId: string, id: string, data: Partial<Contact>): Promise<Contact> {
    const idx = this.cache.contacts.findIndex((x) => x.id === id && x.ownerId === ownerId);
    if (idx === -1) throw new Error("Contact not found or unauthorized");
    const updated = {
      ...this.cache.contacts[idx],
      ...data,
      updatedAt: new Date(),
    };
    this.cache.contacts[idx] = updated;
    this.saveToStorage();
    return updated;
  }

  async deleteContact(ownerId: string, id: string): Promise<boolean> {
    const exists = this.cache.contacts.some((x) => x.id === id && x.ownerId === ownerId);
    if (!exists) throw new Error("Contact not found or unauthorized");
    this.cache.contacts = this.cache.contacts.filter((x) => !(x.id === id && x.ownerId === ownerId));
    this.cache.leads = this.cache.leads.filter((x) => !(x.contactId === id && x.ownerId === ownerId));
    this.cache.conversations = this.cache.conversations.filter((x) => !(x.contactId === id && x.ownerId === ownerId));
    this.saveToStorage();
    return true;
  }

  async getLeads(ownerId: string): Promise<Lead[]> {
    return this.cache.leads
      .filter((x) => x.ownerId === ownerId)
      .map((lead) => ({
        ...lead,
        contact: this.cache.contacts.find((c) => c.id === lead.contactId && c.ownerId === ownerId),
        agent: this.cache.users.find((u) => u.id === lead.assignedTo),
      }));
  }

  async createLead(ownerId: string, data: Omit<Lead, "id" | "ownerId" | "createdAt" | "updatedAt">): Promise<Lead> {
    const lead: Lead = {
      ...data,
      id: "lead-" + Math.random().toString(36).substr(2, 9),
      ownerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.cache.leads.push(lead);
    this.saveToStorage();
    return {
      ...lead,
      contact: this.cache.contacts.find((c) => c.id === lead.contactId && c.ownerId === ownerId),
      agent: this.cache.users.find((u) => u.id === lead.assignedTo),
    };
  }

  async updateLead(ownerId: string, id: string, data: Partial<Lead>): Promise<Lead> {
    const idx = this.cache.leads.findIndex((x) => x.id === id && x.ownerId === ownerId);
    if (idx === -1) throw new Error("Lead not found or unauthorized");
    const updated = {
      ...this.cache.leads[idx],
      ...data,
      updatedAt: new Date(),
    };
    this.cache.leads[idx] = updated;
    this.saveToStorage();
    return {
      ...updated,
      contact: this.cache.contacts.find((c) => c.id === updated.contactId && c.ownerId === ownerId),
      agent: this.cache.users.find((u) => u.id === updated.assignedTo),
    };
  }

  async getConversations(ownerId: string): Promise<Conversation[]> {
    return this.cache.conversations
      .filter((x) => x.ownerId === ownerId)
      .map((conv) => {
        const messages = this.cache.messages.filter((m) => m.conversationId === conv.id && m.ownerId === ownerId);
        const unreadCount = messages.filter((m) => m.sender === "contact" && m.status !== "read").length;
        return {
          ...conv,
          contact: this.cache.contacts.find((c) => c.id === conv.contactId && c.ownerId === ownerId),
          unreadCount,
        };
      })
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async createConversation(ownerId: string, data: Omit<Conversation, "id" | "ownerId" | "updatedAt">): Promise<Conversation> {
    const conv: Conversation = {
      ...data,
      id: "conv-" + Math.random().toString(36).substr(2, 9),
      ownerId,
      updatedAt: new Date(),
    };
    this.cache.conversations.unshift(conv);
    this.saveToStorage();
    return conv;
  }

  async getMessages(ownerId: string, conversationId: string): Promise<Message[]> {
    return this.cache.messages
      .filter((m) => m.conversationId === conversationId && m.ownerId === ownerId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createMessage(ownerId: string, data: Omit<Message, "id" | "ownerId" | "createdAt">): Promise<Message> {
    const msg: Message = {
      ...data,
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      ownerId,
      createdAt: new Date(),
    };
    this.cache.messages.push(msg);

    // Update conversation last message
    const convIdx = this.cache.conversations.findIndex((x) => x.id === data.conversationId && x.ownerId === ownerId);
    if (convIdx !== -1) {
      this.cache.conversations[convIdx].lastMessage = data.message;
      this.cache.conversations[convIdx].updatedAt = new Date();
    }

    this.saveToStorage();
    return msg;
  }

  async markMessagesAsRead(ownerId: string, conversationId: string): Promise<boolean> {
    this.cache.messages = this.cache.messages.map((m) => {
      if (m.conversationId === conversationId && m.sender === "contact" && m.ownerId === ownerId) {
        return { ...m, status: "read" };
      }
      return m;
    });
    this.saveToStorage();
    return true;
  }

  async getTemplates(ownerId: string): Promise<Template[]> {
    return this.cache.templates.filter((x) => x.ownerId === ownerId);
  }

  async createTemplate(ownerId: string, data: Omit<Template, "id" | "ownerId">): Promise<Template> {
    // Check duplicates under same owner
    const exists = this.cache.templates.some((t) => t.name.toLowerCase() === data.name.toLowerCase() && t.ownerId === ownerId);
    if (exists) throw new Error("A template with this name already exists in your workspace.");

    const template: Template = {
      ...data,
      id: "tpl-" + Math.random().toString(36).substr(2, 9),
      ownerId,
    };
    this.cache.templates.unshift(template);
    this.saveToStorage();
    return template;
  }

  async updateTemplate(ownerId: string, id: string, data: Partial<Template>): Promise<Template> {
    const idx = this.cache.templates.findIndex((x) => x.id === id && x.ownerId === ownerId);
    if (idx === -1) throw new Error("Template not found or unauthorized");
    const updated = {
      ...this.cache.templates[idx],
      ...data,
    };
    this.cache.templates[idx] = updated;
    this.saveToStorage();
    return updated;
  }

  async deleteTemplate(ownerId: string, id: string): Promise<boolean> {
    const exists = this.cache.templates.some((x) => x.id === id && x.ownerId === ownerId);
    if (!exists) throw new Error("Template not found or unauthorized");
    this.cache.templates = this.cache.templates.filter((x) => !(x.id === id && x.ownerId === ownerId));
    this.saveToStorage();
    return true;
  }

  async getCampaigns(ownerId: string): Promise<Campaign[]> {
    return this.cache.campaigns
      .filter((x) => x.ownerId === ownerId)
      .map((camp) => ({
        ...camp,
        template: this.cache.templates.find((t) => t.id === camp.templateId && t.ownerId === ownerId),
      }));
  }

  async createCampaign(ownerId: string, data: Omit<Campaign, "id" | "ownerId" | "createdAt" | "sent" | "delivered" | "read" | "failed">): Promise<Campaign> {
    const campaign: Campaign = {
      ...data,
      id: "camp-" + Math.random().toString(36).substr(2, 9),
      ownerId,
      createdAt: new Date(),
      sent: 0,
      delivered: 0,
      read: 0,
      failed: 0,
    };
    this.cache.campaigns.unshift(campaign);
    this.saveToStorage();
    return campaign;
  }

  async getAutomations(ownerId: string): Promise<Automation[]> {
    return this.cache.automations.filter((x) => x.ownerId === ownerId);
  }

  async createAutomation(ownerId: string, data: Omit<Automation, "id" | "ownerId">): Promise<Automation> {
    const automation: Automation = {
      ...data,
      id: "auto-" + Math.random().toString(36).substr(2, 9),
      ownerId,
    };
    this.cache.automations.push(automation);
    this.saveToStorage();
    return automation;
  }

  async updateAutomation(ownerId: string, id: string, data: Partial<Automation>): Promise<Automation> {
    const idx = this.cache.automations.findIndex((x) => x.id === id && x.ownerId === ownerId);
    if (idx === -1) throw new Error("Automation not found or unauthorized");
    const updated = {
      ...this.cache.automations[idx],
      ...data,
    };
    this.cache.automations[idx] = updated;
    this.saveToStorage();
    return updated;
  }

  async deleteAutomation(ownerId: string, id: string): Promise<boolean> {
    const exists = this.cache.automations.some((x) => x.id === id && x.ownerId === ownerId);
    if (!exists) throw new Error("Automation not found or unauthorized");
    this.cache.automations = this.cache.automations.filter((x) => !(x.id === id && x.ownerId === ownerId));
    this.saveToStorage();
    return true;
  }

  // Audit Logs - filter system logs for general workspace auditing
  async getLogs(userId?: string): Promise<ActivityLog[]> {
    let list = this.cache.logs;
    if (userId) {
      list = list.filter((l) => l.userId === userId);
    }
    return list
      .map((l) => ({
        ...l,
        user: this.cache.users.find((u) => u.id === l.userId),
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createLog(data: Omit<ActivityLog, "id" | "createdAt">): Promise<ActivityLog> {
    const log: ActivityLog = {
      ...data,
      id: "log-" + Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    this.cache.logs.unshift(log);
    this.saveToStorage();
    return log;
  }
}

export const db = new LocalDB();
