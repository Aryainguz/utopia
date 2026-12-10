import { API_URL } from "@/lib/config";

export type PublicUser = {
  id: string;
  username: string;
  avatarUrl: string;
  bio: string | null;
  createdAt: string;
  /** Verified organisation badge, when the person chose to show it. */
  org: { name: string; shortName: string } | null;
};

export type MyOrg = { name: string; shortName: string; domain: string };

export type Me = Omit<PublicUser, "org"> & {
  role: "USER" | "ADMIN";
  acceptedTerms: boolean;
  org: MyOrg | null;
  orgVerifiedAt: string | null;
  showOrg: boolean;
  notifyReplies: boolean;
  notifyMilestones: boolean;
};

export type Feed = "latest" | "top" | "org";
export type Audience = "everyone" | "org";

export type Post = {
  id: string;
  content: string;
  createdAt: string;
  impressions: number;
  commentCount: number;
  /** The latest few people who replied (up to 3), newest first. */
  repliers: { id: string; avatarUrl: string }[];
  isMine: boolean;
  /** Set when only members of this organisation can see the post. */
  audience: { org: string } | null;
  author: PublicUser;
};

export type Comment = {
  id: string;
  content: string;
  createdAt: string;
  postId: string;
  author: PublicUser;
  isMine: boolean;
  canDelete: boolean;
};

export type Stats = { postCount: number; viewsReceived: number };

export type ActivityItem = {
  id: string;
  /** reply: to your thought. thread: in a conversation you're part of. milestone: many readers. */
  kind: "reply" | "thread" | "milestone";
  createdAt: string;
  unread: boolean;
  /** Whether the person wants this kind as a phone notification. */
  notify: boolean;
  post: { id: string; snippet: string };
  actor: { id: string; username: string; avatarUrl: string } | null;
  /** The reply, for reply and thread. */
  text: string | null;
  /** Readers reached, for milestone. */
  count: number | null;
};

/** The first page also carries how many items are unread; later pages have null. */
export type ActivityPage = Page<"items", ActivityItem> & { unread: number | null };

export type ReportReason =
  | "SPAM"
  | "HARASSMENT"
  | "HATE"
  | "SEXUAL_CONTENT"
  | "CHILD_SAFETY"
  | "SELF_HARM"
  | "VIOLENCE"
  | "PERSONAL_INFO"
  | "OTHER";

export type ReportTarget = "post" | "comment" | "user";

type ModUser = PublicUser & { banned: boolean };
export type AdminReport = {
  id: string;
  reason: ReportReason;
  details: string | null;
  status: "OPEN" | "ACTIONED" | "DISMISSED";
  contentSnapshot: string | null;
  createdAt: string;
  reporter: { id: string; username: string } | null;
  post: { id: string; hidden: boolean; user: ModUser } | null;
  comment: { id: string; hidden: boolean; postId: string; user: ModUser } | null;
  targetUser: ModUser | null;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
  }
}

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, "Can't reach Utopia. Check your connection and try again.", "network");
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.error?.message ?? "Something went wrong. Please try again.";
    const code = data?.error?.code;
    // A 401 on an authenticated call means the session ended (logged out elsewhere, banned, expired).
    if (res.status === 401 && authToken && code === "unauthorized") onUnauthorized?.();
    throw new ApiError(res.status, message, code);
  }
  return data as T;
}

const q = (params: Record<string, string | number | undefined | null>) => {
  const s = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");
  return s ? `?${s}` : "";
};

export type Page<K extends string, T> = { [key in K]: T[] } & { nextCursor: string | null };

export const api = {
  avatars: () => request<{ avatars: string[] }>("GET", "/avatars"),

  register: (b: { username: string; password: string; avatarUrl: string; acceptTerms: true; confirmAdult: true }) =>
    request<{ token: string; user: Me }>("POST", "/auth/register", b),
  login: (b: { username: string; password: string }) => request<{ token: string; user: Me }>("POST", "/auth/login", b),
  logout: () => request<{ ok: true }>("POST", "/auth/logout"),

  me: () => request<{ user: Me; stats: Stats }>("GET", "/me"),
  updateMe: (b: { username?: string; avatarUrl?: string; bio?: string | null; showOrg?: boolean; notifyReplies?: boolean; notifyMilestones?: boolean }) => request<{ user: Me }>("PATCH", "/me", b),
  verifyOrg: (email: string) => request<{ sent: true; org: { name: string; shortName: string }; expiresInSeconds: number }>("POST", "/me/org/verify", { email }),
  confirmOrg: (code: string) => request<{ user: Me }>("POST", "/me/org/confirm", { code }),
  leaveOrg: () => request<{ user: Me }>("DELETE", "/me/org"),
  activity: (cursor?: string) => request<ActivityPage>("GET", `/me/activity${q({ cursor })}`),
  readActivity: (upTo: string) => request<{ readAt: string }>("POST", "/me/activity/read", { upTo }),
  acceptTerms: () => request<{ user: Me }>("POST", "/me/accept-terms", { acceptTerms: true, confirmAdult: true }),
  changePassword: (b: { currentPassword: string; newPassword: string }) => request<{ token: string }>("POST", "/me/password", b),
  deleteAccount: (password: string) => request<{ ok: true }>("DELETE", "/me", { password }),
  myBlocks: () => request<{ users: (PublicUser & { blockedAt: string })[] }>("GET", "/me/blocks"),

  feed: (feed: Feed, cursor?: string) => request<Page<"posts", Post>>("GET", `/posts${q({ feed, cursor })}`),
  post: (id: string) => request<{ post: Post }>("GET", `/posts/${id}`),
  createPost: (content: string, audience: Audience = "everyone") => request<{ post: Post }>("POST", "/posts", { content, audience }),
  deletePost: (id: string) => request<{ ok: true }>("DELETE", `/posts/${id}`),
  views: (ids: string[]) => request<{ counted: number }>("POST", "/posts/views", { ids }),

  comments: (postId: string, cursor?: string) =>
    request<Page<"comments", Comment>>("GET", `/posts/${postId}/comments${q({ cursor, limit: 30 })}`),
  createComment: (postId: string, content: string) =>
    request<{ comment: Comment }>("POST", `/posts/${postId}/comments`, { content }),
  deleteComment: (id: string) => request<{ ok: true }>("DELETE", `/comments/${id}`),

  user: (id: string) =>
    request<{ user: PublicUser; stats: Stats; isMe: boolean; blockedByMe: boolean }>("GET", `/users/${id}`),
  userPosts: (id: string, cursor?: string) => request<Page<"posts", Post>>("GET", `/users/${id}/posts${q({ cursor })}`),
  block: (id: string, blocked: boolean) =>
    request<{ blocked: boolean }>(blocked ? "POST" : "DELETE", `/users/${id}/block`),

  report: (b: { targetType: ReportTarget; targetId: string; reason: ReportReason; details?: string }) =>
    request<{ ok: true }>("POST", "/reports", b),

  adminReports: (status: "OPEN" | "ACTIONED" | "DISMISSED", cursor?: string) =>
    request<Page<"reports", AdminReport> & { openCount: number }>("GET", `/admin/reports${q({ status, cursor })}`),
  moderate: (id: string, action: "dismiss" | "remove_content" | "restore_content" | "ban_user") =>
    request<{ ok: true; status: string }>("POST", `/admin/reports/${id}`, { action }),
};
