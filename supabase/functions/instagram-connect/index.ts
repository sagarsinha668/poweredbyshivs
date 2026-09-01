import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const GRAPH = "https://graph.facebook.com/v21.0";
const SCOPES = [
  "instagram_basic",
  "instagram_content_publish",
  "instagram_manage_insights",
  "pages_show_list",
  "pages_read_engagement",
  "business_management",
].join(",");

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const APP_ID = Deno.env.get("INSTAGRAM_APP_ID");
  const APP_SECRET = Deno.env.get("INSTAGRAM_APP_SECRET");

  try {
    const { action, redirectUri, code, clientId } = await req.json();

    if (action === "status") {
      return json({ configured: Boolean(APP_ID && APP_SECRET) });
    }

    if (!APP_ID || !APP_SECRET) {
      return json({
        error:
          "Instagram publishing is not configured yet. Add your Meta app credentials (INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET) to enable account connection.",
        needsConfig: true,
      }, 400);
    }

    if (action === "authUrl") {
      const url =
        `https://www.facebook.com/v21.0/dialog/oauth?client_id=${APP_ID}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&scope=${encodeURIComponent(SCOPES)}&response_type=code`;
      return json({ url });
    }

    if (action === "callback") {
      const authHeader = req.headers.get("Authorization") ?? "";
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } },
      );
      const { data: userRes } = await supabase.auth.getUser();
      const user = userRes?.user;
      if (!user) return json({ error: "Not signed in" }, 401);

      // 1. short-lived token
      const tokenRes = await fetch(
        `${GRAPH}/oauth/access_token?client_id=${APP_ID}&client_secret=${APP_SECRET}` +
          `&redirect_uri=${encodeURIComponent(redirectUri)}&code=${encodeURIComponent(code)}`,
      );
      const tokenJson = await tokenRes.json();
      if (!tokenRes.ok) return json({ error: tokenJson?.error?.message ?? "Token exchange failed" }, 400);

      // 2. long-lived token (~60 days)
      const llRes = await fetch(
        `${GRAPH}/oauth/access_token?grant_type=fb_exchange_token&client_id=${APP_ID}` +
          `&client_secret=${APP_SECRET}&fb_exchange_token=${tokenJson.access_token}`,
      );
      const llJson = await llRes.json();
      const userToken = llJson.access_token ?? tokenJson.access_token;
      const expiresIn = llJson.expires_in ?? tokenJson.expires_in ?? 60 * 24 * 3600;

      // 3. pages + linked IG business accounts
      const pagesRes = await fetch(
        `${GRAPH}/me/accounts?fields=id,name,access_token,instagram_business_account{id,username,profile_picture_url,followers_count,follows_count,media_count}&access_token=${userToken}`,
      );
      const pagesJson = await pagesRes.json();
      if (!pagesRes.ok) return json({ error: pagesJson?.error?.message ?? "Could not read Pages" }, 400);

      const connected: string[] = [];
      for (const page of pagesJson.data ?? []) {
        const ig = page.instagram_business_account;
        if (!ig) continue;
        const row = {
          owner_id: user.id,
          client_id: clientId ?? null,
          ig_user_id: String(ig.id),
          username: ig.username,
          page_id: String(page.id),
          page_name: page.name,
          access_token: page.access_token ?? userToken,
          token_expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
          profile_picture_url: ig.profile_picture_url ?? null,
          followers_count: ig.followers_count ?? null,
          follows_count: ig.follows_count ?? null,
          media_count: ig.media_count ?? null,
          status: "connected",
        };
        const { data: existing } = await supabase
          .from("instagram_accounts")
          .select("id")
          .eq("owner_id", user.id)
          .eq("ig_user_id", row.ig_user_id)
          .maybeSingle();
        if (existing) {
          await supabase.from("instagram_accounts").update(row).eq("id", existing.id);
        } else {
          await supabase.from("instagram_accounts").insert(row);
        }
        connected.push(ig.username);
      }

      if (connected.length === 0) {
        return json({
          error:
            "No Instagram Business/Creator account found. Convert the account to Business or Creator and link it to a Facebook Page, then try again.",
        }, 400);
      }

      return json({ success: true, connected });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    console.error("instagram-connect error", e);
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});
