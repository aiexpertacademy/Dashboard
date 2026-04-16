import { NextRequest, NextResponse } from "next/server";
import { updatePostStatus } from "@/lib/google-sheets";

function checkAuth(req: NextRequest) {
  const key = req.headers.get("x-api-key") || req.nextUrl.searchParams.get("apiKey");
  return key === process.env.DASHBOARD_API_KEY;
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "Missing post id" }, { status: 400 });

    await updatePostStatus(id, "rejected");

    // Optionally notify n8n so it can log or regenerate
    const n8nUrl = process.env.N8N_REJECT_WEBHOOK;
    if (n8nUrl) {
      await fetch(n8nUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
