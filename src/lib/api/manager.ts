import { supabase } from "@/integrations/supabase/client";

export type PostStatus = "draft" | "scheduled" | "publishing" | "published" | "failed";
export type PostType = "image" | "carousel" | "reel";

export interface Client {
  id: string;
  name: string;
  instagram_handle: string | null;
  notes: string | null;
  color: string | null;
  created_at: string;
}

export interface IgAccount {
  id: string;
  client_id: string | null;
  ig_user_id: string;
  username: string;
  page_name: string | null;
  profile_picture_url: string | null;
  followers_count: number | null;
  follows_count: number | null;
  media_count: number | null;
  status: string;
  token_expires_at: string | null;
}

export interface MediaAsset {
  id: string;
  client_id: string | null;
  storage_path: string;
  media_type: string;
  source: string;
  prompt: string | null;
  created_at: string;
}

export interface ScheduledPost {
  id: string;
  client_id: string | null;
  account_id: string | null;
  analysis_id: string | null;
  post_type: string;
  title: string | null;
  caption: string;
  hashtags: string[] | null;
  media_paths: string[] | null;
  scheduled_at: string | null;
  timezone: string | null;
  status: string;
  ig_media_id: string | null;
  permalink: string | null;
  error_message: string | null;
  retry_count: number;
  autopilot: boolean;
  image_prompt: string | null;
  published_at: string | null;
  created_at: string;
}

export async function requireUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("Please sign in first");
  return id;
}

/* ---------------- clients ---------------- */

export async function listClients() {
  const { data, error } = await supabase.from("clients").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Client[];
}

export async function createClientRecord(input: { name: string; instagram_handle?: string; notes?: string; color?: string }) {
  const owner_id = await requireUserId();
  const { data, error } = await supabase.from("clients").insert({ ...input, owner_id }).select().single();
  if (error) throw error;
  return data as Client;
}

export async function deleteClientRecord(id: string) {
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) throw error;
}

/* ---------------- accounts ---------------- */

export async function listAccounts() {
  const { data, error } = await supabase.from("instagram_accounts").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as IgAccount[];
}

export async function isPublishingConfigured() {
  const { data } = await supabase.functions.invoke("instagram-connect", { body: { action: "status" } });
  return Boolean((data as { configured?: boolean } | null)?.configured);
}

export async function getInstagramAuthUrl(redirectUri: string) {
  const { data, error } = await supabase.functions.invoke("instagram-connect", {
    body: { action: "authUrl", redirectUri },
  });
  if (error) throw new Error(error.message);
  const res = data as { url?: string; error?: string };
  if (res?.error) throw new Error(res.error);
  return res.url!;
}

export async function completeInstagramConnect(code: string, redirectUri: string, clientId?: string | null) {
  const { data, error } = await supabase.functions.invoke("instagram-connect", {
    body: { action: "callback", code, redirectUri, clientId },
  });
  if (error) throw new Error(error.message);
  const res = data as { success?: boolean; connected?: string[]; error?: string };
  if (res?.error) throw new Error(res.error);
  return res.connected ?? [];
}

export async function disconnectAccount(id: string) {
  const { error } = await supabase.from("instagram_accounts").delete().eq("id", id);
  if (error) throw error;
}

export async function syncInsights(accountId?: string) {
  const { data, error } = await supabase.functions.invoke("instagram-insights", { body: { accountId } });
  if (error) throw new Error(error.message);
  const res = data as { synced?: string[]; error?: string };
  if (res?.error) throw new Error(res.error);
  return res.synced ?? [];
}

/* ---------------- media ---------------- */

export async function listMedia() {
  const { data, error } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as MediaAsset[];
}

export async function uploadMedia(file: File, clientId?: string | null) {
  const owner_id = await requireUserId();
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${owner_id}/${crypto.randomUUID()}.${ext}`;
  const { error: upErr } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
  if (upErr) throw upErr;
  const { data, error } = await supabase
    .from("media_assets")
    .insert({
      owner_id,
      client_id: clientId ?? null,
      storage_path: path,
      media_type: file.type.startsWith("video") ? "video" : "image",
      source: "upload",
    })
    .select()
    .single();
  if (error) throw error;
  return data as MediaAsset;
}

export async function deleteMedia(asset: MediaAsset) {
  await supabase.storage.from("media").remove([asset.storage_path]);
  const { error } = await supabase.from("media_assets").delete().eq("id", asset.id);
  if (error) throw error;
}

export async function signedMediaUrl(path: string, expires = 3600) {
  const { data } = await supabase.storage.from("media").createSignedUrl(path, expires);
  return data?.signedUrl ?? null;
}

/* ---------------- posts ---------------- */

export async function listPosts() {
  const { data, error } = await supabase
    .from("scheduled_posts")
    .select("*")
    .order("scheduled_at", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as ScheduledPost[];
}

export async function createPost(input: Partial<ScheduledPost>) {
  const owner_id = await requireUserId();
  const { data, error } = await supabase
    .from("scheduled_posts")
    .insert({ ...input, caption: input.caption ?? "", owner_id } as never)
    .select()
    .single();
  if (error) throw error;
  return data as ScheduledPost;
}

export async function updatePost(id: string, patch: Partial<ScheduledPost>) {
  const { error } = await supabase.from("scheduled_posts").update(patch as never).eq("id", id);
  if (error) throw error;
}

export async function deletePost(id: string) {
  const { error } = await supabase.from("scheduled_posts").delete().eq("id", id);
  if (error) throw error;
}

export async function publishNow(postId: string) {
  const { data, error } = await supabase.functions.invoke("publish-worker", { body: { postId } });
  if (error) throw new Error(error.message);
  const res = data as { results?: Array<{ error?: string; published?: string }>; error?: string };
  if (res?.error) throw new Error(res.error);
  const first = res.results?.[0];
  if (first?.error) throw new Error(first.error);
  return first?.published ?? null;
}

export async function generatePostImage(postId: string, prompt?: string) {
  const { data, error } = await supabase.functions.invoke("generate-post-image", { body: { postId, prompt } });
  if (error) throw new Error(error.message);
  const res = data as { path?: string; error?: string };
  if (res?.error) throw new Error(res.error);
  return res.path!;
}

export async function setAutopilot(id: string, on: boolean) {
  await updatePost(id, { autopilot: on });
}

export async function setAutopilotForAll(ids: string[], on: boolean) {
  if (ids.length === 0) return 0;
  const { error } = await supabase.from("scheduled_posts").update({ autopilot: on } as never).in("id", ids);
  if (error) throw error;
  return ids.length;
}

export async function retryPost(id: string) {
  await updatePost(id, { status: "scheduled", retry_count: 0, error_message: null });
}

/* ---------------- analytics ---------------- */

export async function listSnapshots(accountId?: string) {
  let q = supabase.from("account_snapshots").select("*").order("captured_at", { ascending: true }).limit(200);
  if (accountId) q = q.eq("account_id", accountId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function listPostMetrics() {
  const { data, error } = await supabase
    .from("post_metrics")
    .select("*")
    .order("fetched_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data ?? [];
}

/* -------- send AI calendar to queue -------- */

export interface CalendarEntryLike {
  day: number;
  type: string;
  idea: string;
  hook?: string;
  caption: string;
  hashtags?: string[];
}

export async function sendCalendarToQueue(
  entries: CalendarEntryLike[],
  opts: {
    accountId?: string | null;
    clientId?: string | null;
    analysisId?: string | null;
    startDate: Date;
    hour?: number;
    autopilot?: boolean;
  },
) {
  const owner_id = await requireUserId();
  const hour = opts.hour ?? 11;
  const rows = entries.map((e) => {
    const when = new Date(opts.startDate);
    when.setDate(when.getDate() + (e.day - 1));
    when.setHours(hour, 0, 0, 0);
    const type = e.type === "reel" ? "reel" : e.type === "carousel" ? "carousel" : "image";
    return {
      owner_id,
      account_id: opts.accountId ?? null,
      client_id: opts.clientId ?? null,
      analysis_id: opts.analysisId ?? null,
      post_type: type,
      title: `Day ${e.day}: ${e.idea}`.slice(0, 200),
      caption: [e.hook, e.caption].filter(Boolean).join("\n\n"),
      hashtags: e.hashtags ?? [],
      scheduled_at: when.toISOString(),
      status: "draft",
      autopilot: opts.autopilot ?? false,
    };
  });
  const { error } = await supabase.from("scheduled_posts").insert(rows as never);
  if (error) throw error;
  return rows.length;
}
