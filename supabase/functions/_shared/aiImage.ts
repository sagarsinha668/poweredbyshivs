// Generates a post image with Lovable AI and stores it in the private `media` bucket.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export type Admin = ReturnType<typeof createClient>;

export class AiBlockedError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export function buildPrompt(post: {
  title?: string | null;
  caption?: string | null;
  post_type?: string | null;
  image_prompt?: string | null;
}) {
  if (post.image_prompt) return post.image_prompt;
  const idea = (post.title ?? "").replace(/^Day \d+:\s*/i, "");
  const hook = (post.caption ?? "").split("\n")[0];
  return [
    "Create a scroll-stopping Instagram",
    post.post_type === "reel" ? "reel cover" : "feed graphic",
    `for this content idea: "${idea}".`,
    hook ? `Headline text on the image: "${hook.slice(0, 70)}".` : "",
    "Modern premium brand aesthetic, bold legible typography, high contrast, clean composition,",
    "square 1:1 framing, no watermarks, no gibberish text.",
  ]
    .filter(Boolean)
    .join(" ");
}

export async function generateImageBytes(prompt: string): Promise<Uint8Array> {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) throw new AiBlockedError("AI image generation is not configured (missing LOVABLE_API_KEY).", 401);

  const res = await fetch("https://ai.gateway.lovable.dev/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "google/gemini-3-pro-image",
      prompt,
      n: 1,
    }),
  });

  const text = await res.text();
  if (!res.ok) {
    let message = text;
    try {
      message = JSON.parse(text)?.error?.message ?? JSON.parse(text)?.message ?? text;
    } catch (_) { /* keep raw */ }
    throw new AiBlockedError(message || `Image generation failed (${res.status})`, res.status);
  }

  const json = JSON.parse(text);
  const item = json?.data?.[0] ?? {};
  if (item.b64_json) {
    return Uint8Array.from(atob(item.b64_json), (c) => c.charCodeAt(0));
  }
  const url: string | undefined = item.url ?? json?.url;
  if (url?.startsWith("data:")) {
    return Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0));
  }
  if (url) {
    const imgRes = await fetch(url);
    if (!imgRes.ok) throw new Error("Could not download the generated image");
    return new Uint8Array(await imgRes.arrayBuffer());
  }
  throw new Error("AI returned no image");
}

/** Generates an image for a post, stores it, and attaches it to the post. Returns the storage path. */
export async function generateAndAttachImage(admin: Admin, post: Record<string, unknown>) {
  const prompt = buildPrompt(post as never);
  const bytes = await generateImageBytes(prompt);
  const ownerId = post.owner_id as string;
  const path = `${ownerId}/ai-${crypto.randomUUID()}.png`;

  const { error: upErr } = await admin.storage.from("media").upload(path, bytes, { contentType: "image/png" });
  if (upErr) throw new Error(`Could not store generated image: ${upErr.message}`);

  await admin.from("media_assets").insert({
    owner_id: ownerId,
    client_id: (post.client_id as string) ?? null,
    storage_path: path,
    media_type: "image",
    source: "ai",
    prompt,
  });

  const paths = [...(((post.media_paths as string[]) ?? [])), path];
  await admin.from("scheduled_posts").update({ media_paths: paths }).eq("id", post.id as string);

  return { path, prompt, media_paths: paths };
}
