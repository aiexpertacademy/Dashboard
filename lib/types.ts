export type PostStatus = "pending" | "approved" | "rejected" | "posted";

export interface Post {
  id: string;
  status: PostStatus;
  scheduleDate: string;       // YYYY-MM-DD
  topic: string;
  instagramContent: string;
  facebookContent: string;
  linkedinContent: string;
  imageUrl: string;
  imagePrompt: string;
  createdAt: string;
  approvedAt?: string;
  postedAt?: string;
  instagramPostId?: string;
  facebookPostId?: string;
  linkedinPostId?: string;
}

export type LeadStatus = "new" | "contacted" | "converted";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;     // instagram / facebook / linkedin / website
  appliedFor: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
}

export interface DashboardStats {
  pending: number;
  approved: number;
  posted: number;
  totalLeads: number;
  newLeads: number;
}
