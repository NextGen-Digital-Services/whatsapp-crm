import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/webhooks/whatsapp - Subscription validation hook
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  console.log("--- WEBHOOK GET REQUEST RECEIVED ---");
  console.log("Query Params:", Object.fromEntries(searchParams.entries()));
  console.log("Headers:", Object.fromEntries(request.headers.entries()));

  // Sync client sandbox state
  const sync = searchParams.get("sync");
  if (sync === "true") {
    if (!(global as any).webhookQueue) {
      (global as any).webhookQueue = [];
    }
    const items = [...(global as any).webhookQueue];
    (global as any).webhookQueue = []; // Clear queue
    console.log(`Syncing ${items.length} webhook messages to client dashboard.`);
    return NextResponse.json({ items });
  }

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  // Read configured verify token (fallback to default helper value)
  let localVerifyToken = "meta_crm_verify_token_2026";
  if (typeof window !== "undefined") {
    localVerifyToken = localStorage.getItem("meta_verify_token") || localVerifyToken;
  }

  if (mode && token) {
    if (mode === "subscribe" && token === localVerifyToken) {
      console.log("SUCCESS: Meta Webhook verified successfully.");
      return new Response(challenge, {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      });
    } else {
      console.log(`FAILURE: Verify token mismatch. Expected: ${localVerifyToken}, Got: ${token}`);
      return new Response("Forbidden", { status: 403 });
    }
  }

  return new Response("Bad Request", { status: 400 });
}

// POST /api/webhooks/whatsapp - Incoming message event processor
export async function POST(request: NextRequest) {
  console.log("POST webhook reached");
  try {
    const body = await request.json();
    console.log(JSON.stringify(body, null, 2));

    // Save diagnostics
    (global as any).lastWebhookTimestamp = new Date().toISOString();
    (global as any).lastPayloadReceived = body;

    // Check message payload
    if (
      body.object &&
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages
    ) {
      const value = body.entry[0].changes[0].value;
      const messageData = value.messages[0];
      const contactData = value.contacts ? value.contacts[0] : null;

      const fromPhone = messageData.from; // e.g. "15551234567"
      const fromName = contactData ? contactData.profile.name : "WhatsApp User";
      const messageBody = messageData.text ? messageData.text.body : "Attachment message";
      const messageType = messageData.type || "text";

      console.log(`Parsed Event: Message from ${fromName} (${fromPhone}): "${messageBody}" (${messageType})`);

      // Get default tenant ownerId
      const users = await db.getUsers();
      const ownerId = users[0]?.id || "user-1";

      // 1. Find or create Contact
      let contacts = await db.getContacts(ownerId);
      let contact = contacts.find((c) => c.phone === fromPhone || c.phone === `+${fromPhone}`);

      if (!contact) {
        contact = await db.createContact(ownerId, {
          name: fromName,
          phone: fromPhone.startsWith("+") ? fromPhone : `+${fromPhone}`,
          notes: "Auto-created via incoming WhatsApp webhook.",
          tags: ["New Lead"],
        });
        console.log("Contact created in mock DB:", JSON.stringify(contact, null, 2));

        // 2. Trigger "Lead Created" automation rule if active
        const automations = await db.getAutomations(ownerId);
        const welcomeRule = automations.find(
          (a) => a.triggerType === "lead_created" && a.isActive
        );

        if (welcomeRule) {
          console.log(`Triggering automation rule: ${welcomeRule.name}`);
          // Create Lead
          const lead = await db.createLead(ownerId, {
            contactId: contact.id,
            status: "new",
            source: "WhatsApp Webhook",
          });
          console.log("Lead created for automation:", JSON.stringify(lead, null, 2));
        }
      }

      // 3. Find or Create Conversation
      let conversationsList = await db.getConversations(ownerId);
      let conv = conversationsList.find((cv) => cv.contactId === contact!.id);

      if (!conv) {
        // Create new conversation entry
        conv = {
          id: "conv-" + Math.random().toString(36).substr(2, 9),
          contactId: contact.id,
          lastMessage: messageBody,
          updatedAt: new Date(),
          ownerId,
        };
        console.log("Conversation created in mock DB:", JSON.stringify(conv, null, 2));
        
        // Simulating push to local DB cache
        conversationsList.unshift(conv);
        if (typeof window !== "undefined") {
          localStorage.setItem(`crm_conversations_${ownerId}`, JSON.stringify(conversationsList));
        }
      }

      // 4. Save incoming message log
      const newMsg = await db.createMessage(ownerId, {
        conversationId: conv.id,
        sender: "contact",
        message: messageBody,
        messageType: messageType === "text" ? "text" : messageType === "image" ? "image" : "pdf",
        status: "read",
      });
      console.log("Message created in mock DB:", JSON.stringify(newMsg, null, 2));

      await db.createLog({
        userId: ownerId,
        action: `Received WhatsApp message from ${fromName}`,
        entity: "Webhook Event",
      });

      // Queue for client-side localStorage sync
      if (!(global as any).webhookQueue) {
        (global as any).webhookQueue = [];
      }
      (global as any).webhookQueue.push({
        fromPhone,
        fromName,
        messageBody,
        messageType,
      });
      console.log("Message successfully queued for client synchronization.");
    } else {
      console.log("Webhook POST skipped: Payload does not contain a message structure.");
    }

    return NextResponse.json({ status: "success" }, { status: 200 });
  } catch (err: any) {
    console.error("Webhook error: ", err);
    return NextResponse.json({ error: err.message || "Webhook failed" }, { status: 500 });
  }
}
