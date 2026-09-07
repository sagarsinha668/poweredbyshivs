import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { generateAndAttachImage, AiBlockedError } from "../_shared/aiImage.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userRes } = await userClient.auth.getUser();
    const user = userRes?.user;
    if (!user) return json({ error: "Not signed in" }, 401);

    const { postId, prompt } = await req.json();
    if (!postId) return json({ error: "postId is required" }, 400);

    const { data: post } = await admin
      .from("scheduled_posts")
      .select("*")
      .eq("id", postId)
      .eq("owner_id", user.id)
      .maybeSingle();
    if (!post) return json({ error: "Post not found" }, 404);

    const result = await generateAndAttachImage(admin, { ...post, image_prompt: prompt ?? null });
    return json({ success: true, ...result });
  } catch (e) {
    console.error("generate-post-image error", e);
    if (e instanceof AiBlockedError) return json({ error: e.message }, e.status);
    return json({ error: e instanceof Error ? e.message : "Image generation failed" }, 500);
  }
});
