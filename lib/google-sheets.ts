import { google } from "googleapis";
import type { Post, Lead, PostStatus } from "./types";

// ── Auth ─────────────────────────────────────────────────────────────────────
function getAuth() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
  const key   = process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n");
  return new google.auth.JWT(email, undefined, key, [
    "https://www.googleapis.com/auth/spreadsheets",
  ]);
}

const SHEET_ID = () => process.env.GOOGLE_SHEETS_ID!;

// ── Sheet tab names ───────────────────────────────────────────────────────────
const POSTS_TAB  = "Posts";
const LEADS_TAB  = "Leads";

// ── Posts columns (A→O) ───────────────────────────────────────────────────────
// A:ID  B:Status  C:ScheduleDate  D:Topic  E:Instagram  F:Facebook  G:LinkedIn
// H:ImageURL  I:ImagePrompt  J:CreatedAt  K:ApprovedAt  L:PostedAt
// M:InstaID  N:FBID  O:LinkedInID

function rowToPost(row: string[]): Post {
  return {
    id:               row[0]  || "",
    status:          (row[1]  || "pending") as PostStatus,
    scheduleDate:     row[2]  || "",
    topic:            row[3]  || "",
    instagramContent: row[4]  || "",
    facebookContent:  row[5]  || "",
    linkedinContent:  row[6]  || "",
    imageUrl:         row[7]  || "",
    imagePrompt:      row[8]  || "",
    createdAt:        row[9]  || "",
    approvedAt:       row[10] || undefined,
    postedAt:         row[11] || undefined,
    instagramPostId:  row[12] || undefined,
    facebookPostId:   row[13] || undefined,
    linkedinPostId:   row[14] || undefined,
  };
}

// ── Leads columns (A→I) ───────────────────────────────────────────────────────
// A:ID  B:Name  C:Email  D:Phone  E:Source  F:AppliedFor  G:Message  H:Status  I:CreatedAt

function rowToLead(row: string[]) {
  return {
    id:         row[0] || "",
    name:       row[1] || "",
    email:      row[2] || "",
    phone:      row[3] || "",
    source:     row[4] || "",
    appliedFor: row[5] || "",
    message:    row[6] || "",
    status:     row[7] || "new",
    createdAt:  row[8] || "",
  };
}

// ── Read all posts ────────────────────────────────────────────────────────────
export async function getPosts(statusFilter?: PostStatus): Promise<Post[]> {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID(),
    range: `${POSTS_TAB}!A2:O`,
  });
  const rows = (res.data.values || []) as string[][];
  const posts = rows.filter((r) => r[0]).map(rowToPost);
  if (statusFilter) return posts.filter((p) => p.status === statusFilter);
  return posts;
}

// ── Update post status ────────────────────────────────────────────────────────
export async function updatePostStatus(
  id: string,
  status: PostStatus,
  extraFields?: Partial<Record<"approvedAt" | "postedAt", string>>
) {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });

  // find row index
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID(),
    range: `${POSTS_TAB}!A2:A`,
  });
  const ids = ((res.data.values || []) as string[][]).map((r) => r[0]);
  const rowIdx = ids.indexOf(id);
  if (rowIdx === -1) throw new Error(`Post ${id} not found`);
  const sheetRow = rowIdx + 2; // +1 for header, +1 for 1-based index

  const now = new Date().toISOString();
  const updates: { range: string; values: string[][] }[] = [
    { range: `${POSTS_TAB}!B${sheetRow}`, values: [[status]] },
  ];
  if (status === "approved") {
    updates.push({ range: `${POSTS_TAB}!K${sheetRow}`, values: [[extraFields?.approvedAt || now]] });
  }
  if (status === "posted") {
    updates.push({ range: `${POSTS_TAB}!L${sheetRow}`, values: [[extraFields?.postedAt || now]] });
  }

  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: SHEET_ID(),
    requestBody: {
      valueInputOption: "RAW",
      data: updates,
    },
  });
}

// ── Read all leads ────────────────────────────────────────────────────────────
export async function getLeads() {
  const sheets = google.sheets({ version: "v4", auth: getAuth() });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID(),
    range: `${LEADS_TAB}!A2:I`,
  });
  const rows = (res.data.values || []) as string[][];
  return rows.filter((r) => r[0]).map(rowToLead);
}

// ── Stats ─────────────────────────────────────────────────────────────────────
export async function getStats() {
  const [posts, leads] = await Promise.all([getPosts(), getLeads()]);
  return {
    pending:   posts.filter((p) => p.status === "pending").length,
    approved:  posts.filter((p) => p.status === "approved").length,
    posted:    posts.filter((p) => p.status === "posted").length,
    totalLeads: leads.length,
    newLeads:  leads.filter((l) => l.status === "new").length,
  };
}
