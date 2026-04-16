import { NextRequest, NextResponse } from "next/server";
import { getLeads } from "@/lib/google-sheets";

function checkAuth(req: NextRequest) {
  const key = req.headers.get("x-api-key") || req.nextUrl.searchParams.get("apiKey");
  return key === process.env.DASHBOARD_API_KEY;
}

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const leads = await getLeads();
    return NextResponse.json({ leads });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
