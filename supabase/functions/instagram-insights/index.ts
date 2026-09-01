import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const GRAPH = "https://graph.facebook.com/v21.0";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userRes } = await supabase.auth.getUser();
    const user = userRes?.user;
    if (!user) return json({ error: "Not signed in" }, 401);

    const { accountId } = await req.json().catch(() => ({}));

    let q = supabase.from("instagram_accounts").select("*").eq("owner_id", user.id);
    if (accountId) q = q.eq("id", accountId);
    const { data: accounts } = await q.limit(10);
    if (!accounts || accounts.length === 0) return json({ error: "No connected accounts" }, 400);

    const synced: string[] = [];

    for (const acc of accounts) {
      const token = acc.access_token;
      if (!token) continue;
      try {
        const profRes = await fetch(
          `${GRAPH}/${acc.ig_user_id}?fields=followers_count,follows_count,media_count,profile_picture_url&access_token=${token}`,
        );
        const prof = await profRes.json();
        if (!profRes.ok) throw new Error(prof?.error?.message ?? "Profile fetch failed");

        await supabase
          .from("instagram_accounts")
          .update({
            followers_count: prof.followers_count ?? acc.followers_count,
            follows_count: prof.follows_count ?? acc.follows_count,
            media_count: prof.media_count ?? acc.media_count,
            profile_picture_url: prof.profile_picture_url ?? acc.profile_picture_url,
            status: "connected",
          })
          .eq("id", acc.id);

        await supabase.from("account_snapshots").insert({
          owner_id: user.id,
          account_id: acc.id,
          followers_count: prof.followers_count ?? null,
          follows_count: prof.follows_count ?? null,
          media_count: prof.media_count ?? null,
        });

        // per-post metrics for published posts
        const { data: posts } = await supabase
          .from("scheduled_posts")
          .select("id, ig_media_id")
          .eq("owner_id", user.id)
          .eq("account_id", acc.id)
          .not("ig_media_id", "is", null)
          .order("published_at", { ascending: false })
          .limit(25);

        for (const p of posts ?? []) {
          try {
            const mRes = await fetch(
              `${GRAPH}/${p.ig_media_id}?fields=like_count,comments_count&access_token=${token}`,
            );
            const m = await mRes.json();
            if (!mRes.ok) continue;
            const iRes = await fetch(
              `${GRAPH}/${p.ig_media_id}/insights?metric=reach,saved,shares&access_token=${token}`,
            );
            const ins = await iRes.json();
            const val = (name: string) =>
              ins?.data?.find((d: any) => d.name === name)?.values?.[0]?.value ?? 0;
            const reach = val("reach");
            const likes = m.like_count ?? 0;
            const comments = m.comments_count ?? 0;
            const saves = val("saved");
            const shares = val("shares");
            await supabase.from("post_metrics").insert({
              owner_id: user.id,
              post_id: p.id,
              ig_media_id: p.ig_media_id,
              likes,
              comments,
              saves,
              shares,
              reach,
              engagement_rate: reach > 0 ? Number((((likes + comments + saves + shares) / reach) * 100).toFixed(2)) : null,
            });
          } catch (_) { /* skip post */ }
        }

        synced.push(acc.username);
      } catch (e) {
        console.error("sync failed", acc.username, e);
        await supabase.from("instagram_accounts").update({ status: "needs_reconnect" }).eq("id", acc.id);
      }
    }

    return json({ success: true, synced });
  } catch (e) {
    console.error("instagram-insights error", e);
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});
