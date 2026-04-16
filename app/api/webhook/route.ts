/**
 * Incoming webhook from n8n → dashboard
 * n8n calls this after generating content so the dashboard refreshes.
 * Also used to mark posts as "posted" after n8n publishes them.
 */
import { NextRequest, NextResponse } from "next/server";
import { updatePostStatus } from "@/lib/google-sheets";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-webhook-secret");
  if (secret !== process.env.WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action, id, instagramPostId, facebookPostId, linkedinPostId } = body;

    if (action === "mark_posted" && id) {
      await updatePostStatus(id, "posted");
      // Optionally store platform post IDs here via sheets.batchUpdate
      void instagramPostId; void facebookPostId; void linkedinPostId;
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
