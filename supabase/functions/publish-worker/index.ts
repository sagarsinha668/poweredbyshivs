import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { generateAndAttachImage, AiBlockedError } from "../_shared/aiImage.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const GRAPH = "https://graph.facebook.com/v21.0";
const BATCH = 5;
const JOB = "publish_worker";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

async function signedUrl(path: string) {
  const { data, error } = await admin.storage.from("media").createSignedUrl(path, 3600);
  if (error || !data) throw new Error(`Media not accessible: ${path}`);
  return data.signedUrl;
}

async function graph(path: string, params: Record<string, string>) {
  const body = new URLSearchParams(params);
  const res = await fetch(`${GRAPH}/${path}`, { method: "POST", body });
  const j = await res.json();
  if (!res.ok) throw new Error(j?.error?.message ?? "Instagram API error");
  return j;
}

async function waitForContainer(id: string, token: string) {
  for (let i = 0; i < 20; i++) {
    const res = await fetch(`${GRAPH}/${id}?fields=status_code,status&access_token=${token}`);
    const j = await res.json();
    if (j.status_code === "FINISHED") return;
    if (j.status_code === "ERROR" || j.status_code === "EXPIRED") throw new Error(j.status ?? "Container failed");
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error("Media processing timed out");
}

async function publishPost(post: any, account: any) {
  const token = account.access_token as string;
  if (!token) throw new Error("Instagram account has no valid access token — reconnect it.");
  const igUser = account.ig_user_id as string;
  const caption = [post.caption, (post.hashtags ?? []).join(" ")].filter(Boolean).join("\n\n").slice(0, 2200);
  const paths: string[] = post.media_paths ?? [];
  if (paths.length === 0) throw new Error("No media attached");

  let creationId: string;

  if (post.post_type === "carousel" && paths.length > 1) {
    const children: string[] = [];
    for (const p of paths.slice(0, 10)) {
      const c = await graph(`${igUser}/media`, {
        image_url: await signedUrl(p),
        is_carousel_item: "true",
        access_token: token,
      });
      children.push(c.id);
    }
    const parent = await graph(`${igUser}/media`, {
      media_type: "CAROUSEL",
      children: children.join(","),
      caption,
      access_token: token,
    });
    creationId = parent.id;
  } else if (post.post_type === "reel" || post.post_type === "video") {
    const c = await graph(`${igUser}/media`, {
      media_type: "REELS",
      video_url: await signedUrl(paths[0]),
      caption,
      access_token: token,
    });
    creationId = c.id;
    await waitForContainer(creationId, token);
  } else {
    const c = await graph(`${igUser}/media`, {
      image_url: await signedUrl(paths[0]),
      caption,
      access_token: token,
    });
    creationId = c.id;
  }

  const published = await graph(`${igUser}/media_publish`, {
    creation_id: creationId,
    access_token: token,
  });

  let permalink: string | null = null;
  try {
    const res = await fetch(`${GRAPH}/${published.id}?fields=permalink&access_token=${token}`);
    const j = await res.json();
    permalink = j.permalink ?? null;
  } catch (_) { /* non-fatal */ }

  return { igMediaId: published.id as string, permalink };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const singlePostId: string | undefined = body?.postId;

    // paused-state guard
    const { data: state } = await admin.from("job_state").select("*").eq("name", JOB).maybeSingle();
    if (state?.status === "paused" && !singlePostId) {
      return json({ skipped: true, reason: state.paused_reason ?? "paused" });
    }

    // single-flight lock
    if (!singlePostId) {
      const now = new Date();
      const lease = new Date(now.getTime() + 4 * 60 * 1000).toISOString();
      const { data: locked } = await admin
        .from("job_state")
        .update({ locked_until: lease, last_run_at: now.toISOString() })
        .eq("name", JOB)
        .or(`locked_until.is.null,locked_until.lt.${now.toISOString()}`)
        .select("name");
      if (!locked || locked.length === 0) return json({ skipped: true, reason: "already running" });
    }

    let query = admin
      .from("scheduled_posts")
      .select("*")
      // autopilot drafts publish themselves at their slot, even if nobody touched them
      .or("status.in.(scheduled,failed),and(status.eq.draft,autopilot.is.true)")
      .lt("retry_count", 3)
      .order("scheduled_at", { ascending: true })
      .limit(BATCH);

    if (singlePostId) {
      query = admin.from("scheduled_posts").select("*").eq("id", singlePostId).limit(1);
    } else {
      query = query.lte("scheduled_at", new Date().toISOString());
    }

    const { data: posts, error } = await query;
    if (error) throw error;
    if (!posts || posts.length === 0) return json({ processed: 0 });

    const results: Array<Record<string, unknown>> = [];

    for (const post of posts) {
      // idempotency: skip anything already published
      if (post.ig_media_id) { results.push({ id: post.id, skipped: "already published" }); continue; }
      await admin.from("scheduled_posts").update({ status: "publishing" }).eq("id", post.id);
      try {
        const { data: account } = await admin
          .from("instagram_accounts")
          .select("*")
          .eq("id", post.account_id)
          .maybeSingle();
        if (!account) throw new Error("No Instagram account linked to this post");

        // Autopilot: create the visual with AI when nothing was attached
        if ((post.media_paths ?? []).length === 0 && post.autopilot && post.post_type !== "reel") {
          const { media_paths } = await generateAndAttachImage(admin, post);
          post.media_paths = media_paths;
          post.post_type = "image";
        }

        const { igMediaId, permalink } = await publishPost(post, account);
        await admin
          .from("scheduled_posts")
          .update({
            status: "published",
            ig_media_id: igMediaId,
            permalink,
            published_at: new Date().toISOString(),
            error_message: null,
          })
          .eq("id", post.id);
        results.push({ id: post.id, published: igMediaId });
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Publish failed";
        // AI credits/policy blocked → pause the whole automation instead of burning retries
        if (e instanceof AiBlockedError && (e.status === 402 || e.status === 403)) {
          await admin
            .from("job_state")
            .update({ status: "paused", paused_reason: msg, locked_until: null })
            .eq("name", JOB);
          await admin.from("scheduled_posts").update({ status: "draft", error_message: msg }).eq("id", post.id);
          results.push({ id: post.id, paused: msg });
          break;
        }
        await admin
          .from("scheduled_posts")
          .update({
            status: "failed",
            error_message: msg,
            retry_count: (post.retry_count ?? 0) + 1,
          })
          .eq("id", post.id);
        results.push({ id: post.id, error: msg });
      }
    }

    if (!singlePostId) {
      await admin.from("job_state").update({ locked_until: null }).eq("name", JOB);
    }

    return json({ processed: results.length, results });
  } catch (e) {
    console.error("publish-worker error", e);
    await admin.from("job_state").update({ locked_until: null }).eq("name", JOB);
    return json({ error: e instanceof Error ? e.message : "Worker error" }, 500);
  }
});
