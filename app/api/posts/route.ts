import { NextRequest, NextResponse } from "next/server";
import { getPosts, getStats } from "@/lib/google-sheets";
import type { PostStatus } from "@/lib/types";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function checkAuth(req: NextRequest) {
  const key = req.headers.get("x-api-key") || req.nextUrl.searchParams.get("apiKey");
  return key === process.env.DASHBOARD_API_KEY;
}

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) return unauthorized();
  try {
    const status = req.nextUrl.searchParams.get("status") as PostStatus | null;
    const [posts, stats] = await Promise.all([
      getPosts(status || undefined),
      getStats(),
    ]);
    return NextResponse.json({ posts, stats });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
