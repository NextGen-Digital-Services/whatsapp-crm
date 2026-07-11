import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/webhooks/whatsapp - Subscription validation hook
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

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
      console.log("Meta Webhook verified successfully.");
      return new Response(challenge, {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      });
    } else {
      return new Response("Forbidden", { status: 403 });
    }
  }

  return new Response("Bad Request", { status: 400 });
}

// POST /api/webhooks/whatsapp - Incoming message event processor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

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

      const fromPhone = messageData.from; // e.g. "+15551234567"
      const fromName = contactData ? contactData.profile.name : "WhatsApp User";
      const messageBody = messageData.text ? messageData.text.body : "Attachment message";
      const messageType = messageData.type || "text";

      console.log(`Received WhatsApp msg from ${fromName} (${fromPhone}): ${messageBody}`);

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

        // 2. Trigger "Lead Created" automation rule if active
        const automations = await db.getAutomations(ownerId);
        const welcomeRule = automations.find(
          (a) => a.triggerType === "lead_created" && a.isActive
        );

        if (welcomeRule) {
          // Trigger welcome response simulation
          console.log(`Triggering automation rule: ${welcomeRule.name}`);
          
          // Create Lead
          await db.createLead(ownerId, {
            contactId: contact.id,
            status: "new",
            source: "WhatsApp Webhook",
          });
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
        // Simulating push to local DB cache
        conversationsList.unshift(conv);
        if (typeof window !== "undefined") {
          localStorage.setItem(`crm_conversations_${ownerId}`, JSON.stringify(conversationsList));
        }
      }

      // 4. Save incoming message log
      await db.createMessage(ownerId, {
        conversationId: conv.id,
        sender: "contact",
        message: messageBody,
        messageType: messageType === "text" ? "text" : messageType === "image" ? "image" : "pdf",
        status: "read",
      });

      await db.createLog({
        userId: ownerId,
        action: `Received WhatsApp message from ${fromName}`,
        entity: "Webhook Event",
      });
    }

    return NextResponse.json({ status: "success" }, { status: 200 });
  } catch (err: any) {
    console.error("Webhook error: ", err);
    return NextResponse.json({ error: err.message || "Webhook failed" }, { status: 500 });
  }
}
