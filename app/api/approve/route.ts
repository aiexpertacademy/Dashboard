import { NextRequest, NextResponse } from "next/server";
import { updatePostStatus, getPosts } from "@/lib/google-sheets";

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

    // 1. Update Google Sheets status → approved
    await updatePostStatus(id, "approved");

    // 2. Get full post data to send to n8n
    const posts = await getPosts();
    const post = posts.find((p) => p.id === id);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    // 3. Trigger n8n approval webhook
    const n8nUrl = process.env.N8N_APPROVE_WEBHOOK;
    if (n8nUrl) {
      await fetch(n8nUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post }),
      });
    }

    return NextResponse.json({ success: true, post });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
