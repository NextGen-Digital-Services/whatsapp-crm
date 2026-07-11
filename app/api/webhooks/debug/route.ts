import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  if (!(global as any).webhookQueue) {
    (global as any).webhookQueue = [];
  }

  return NextResponse.json({
    queueSize: (global as any).webhookQueue.length,
    lastWebhookTimestamp: (global as any).lastWebhookTimestamp || null,
    lastPayloadReceived: (global as any).lastPayloadReceived || null,
    status: "online",
  });
}
