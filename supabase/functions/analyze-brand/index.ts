import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { brandName, instagramHandle, instagramData, competitors, customInstructions } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const brandIdentifier = instagramHandle || brandName;

    let instagramContext = "";
    if (instagramData) {
      instagramContext = `
REAL INSTAGRAM DATA:
- Username: @${instagramData.username}
- Full Name: ${instagramData.fullName || "Unknown"}
- Followers: ${instagramData.followerCount?.toLocaleString() || "Unknown"}
- Following: ${instagramData.followingCount?.toLocaleString() || "Unknown"}
- Posts: ${instagramData.postCount?.toLocaleString() || "Unknown"}
- Verified: ${instagramData.isVerified ? "Yes" : "No"}
- Engagement Rate: ${instagramData.engagementRate?.toFixed(1) || "Unknown"}%
- Bio: ${instagramData.bio || "Not available"}
`;
    }

    let competitorContext = "";
    if (Array.isArray(competitors) && competitors.length > 0) {
      competitorContext = `\nUSER-PROVIDED COMPETITORS (use these as the primary competitor set): ${competitors.join(", ")}\n`;
    } else {
      competitorContext = `\nAuto-pick 3-5 strong, real competitors in the same niche.\n`;
    }

    const customContext = customInstructions
      ? `\nADDITIONAL CLIENT INSTRUCTIONS (must follow):\n${customInstructions}\n`
      : "";

    const systemPrompt = `You are a senior digital marketing manager with 15+ years experience in Instagram, brand strategy, and competitive analysis. Provide deep, actionable, agency-quality insights.

Return ONLY valid JSON in this exact schema:
{
  "brandSummary": "string",
  "contentGap": { "title": "string", "gaps": ["..."], "recommendations": ["..."] },
  "keywordGap": { "title": "string", "missingKeywords": ["..."], "suggestedHashtags": ["#..."], "recommendations": ["..."] },
  "swot": { "strengths": ["..."], "weaknesses": ["..."], "opportunities": ["..."], "threats": ["..."] },
  "competitors": {
    "title": "Competitor Analysis",
    "competitors": [ { "name": "@handle or Name", "strength": "...", "weakness": "...", "followers": "approx", "keyTactic": "..." } ],
    "recommendations": ["..."]
  },
  "growthStrategy": {
    "title": "90-Day Growth Strategy",
    "phase1": { "title": "Days 1-30", "actions": ["..."] },
    "phase2": { "title": "Days 31-60", "actions": ["..."] },
    "phase3": { "title": "Days 61-90", "actions": ["..."] },
    "projectedGrowth": "..."
  },
  "engagementOptimization": {
    "title": "Engagement Optimization",
    "currentIssues": ["..."],
    "recommendations": ["..."],
    "bestPostingTimes": ["..."]
  },
  "scopeOfWork": {
    "title": "Recommended Scope of Work",
    "services": [ { "service": "...", "description": "...", "priority": "High|Medium|Low" } ],
    "estimatedTimeline": "..."
  },
  "bioRecommendations": {
    "title": "Instagram Bio Recommendations",
    "currentBioCritique": "what's wrong/missing with current bio",
    "variants": [
      { "bio": "full bio text with emojis and line breaks using \\n", "characterCount": 0, "cta": "...", "linkSuggestion": "...", "rationale": "..." }
    ]
  },
  "hashtagStrategy": {
    "title": "Top Hashtags To Target",
    "mega": [ { "tag": "#example", "estimatedPosts": "1M+", "note": "..." } ],
    "macro": [ { "tag": "#example", "estimatedPosts": "100K-1M", "note": "..." } ],
    "micro": [ { "tag": "#example", "estimatedPosts": "10K-100K", "note": "..." } ],
    "branded": [ { "tag": "#example", "estimatedPosts": "niche", "note": "..." } ],
    "usageTips": ["..."]
  },
  "contentBuckets": {
    "title": "Content Buckets",
    "buckets": [
      { "name": "Education", "allocation": 25, "purpose": "...", "sampleIdeas": ["...","...","..."] }
    ]
  },
  "pinterestIdeas": {
    "title": "Pinterest Ideas",
    "ideas": [
      { "title": "...", "description": "...", "targetKeyword": "...", "board": "...", "pinType": "idea|static|video" }
    ]
  },
  "storyIdeas": {
    "title": "Instagram Story Ideas",
    "ideas": [
      { "type": "poll|quiz|qna|countdown|bts|ugc|product-demo|testimonial", "hook": "...", "frames": ["frame1","frame2","frame3"], "cta": "...", "stickers": ["..."] }
    ]
  },
  "contentCalendar": {
    "title": "30-Day Content Calendar",
    "entries": [
      { "day": 1, "type": "static|carousel|reel", "idea": "...", "hook": "...", "imageCopy": "...", "reelCopy": "...", "caption": "...", "hashtags": ["#..."] }
    ]
  }
}

REQUIREMENTS:
- contentCalendar: EXACTLY 30 entries, mix of ~10 static, ~10 carousels, ~10 reels.
- bioRecommendations.variants: 3 variants, each <=150 chars.
- hashtagStrategy: 5 mega, 10 macro, 10 micro, 5 branded.
- contentBuckets.buckets: 5-7 buckets, allocations sum to 100.
- pinterestIdeas.ideas: 10 ideas.
- storyIdeas.ideas: 15 ideas with 3-5 frames each.
- All recommendations must be specific to this brand's niche, audience, and competitor landscape.`;

    const userPrompt = `Analyze Instagram brand: "${brandIdentifier}".
${instagramContext}${competitorContext}${customContext}
Return the complete JSON object now.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Failed to analyze brand" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("No content in AI response");

    let analysis;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : { rawAnalysis: content };
    } catch (e) {
      console.error("Parse error:", e);
      analysis = { rawAnalysis: content };
    }

    return new Response(
      JSON.stringify({ success: true, analysis, brandName: brandIdentifier }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in analyze-brand:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
