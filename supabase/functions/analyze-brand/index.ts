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
    const { brandName, instagramHandle, instagramData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const brandIdentifier = instagramHandle || brandName;
    
    // Build context from real Instagram data if available
    let instagramContext = "";
    if (instagramData) {
      instagramContext = `
REAL INSTAGRAM DATA (use this for accurate analysis):
- Username: @${instagramData.username}
- Full Name: ${instagramData.fullName || "Unknown"}
- Followers: ${instagramData.followerCount?.toLocaleString() || "Unknown"}
- Following: ${instagramData.followingCount?.toLocaleString() || "Unknown"}
- Posts: ${instagramData.postCount?.toLocaleString() || "Unknown"}
- Verified: ${instagramData.isVerified ? "Yes" : "No"}
- Estimated Engagement Rate: ${instagramData.engagementRate?.toFixed(1) || "Unknown"}%
- Bio: ${instagramData.bio || "Not available"}

Use this real data to provide more accurate and specific recommendations.
`;
    }

    const systemPrompt = `You are a senior digital marketing manager with 15+ years of experience in Instagram marketing, brand strategy, and competitive analysis. You provide detailed, actionable insights based on your deep expertise.

When analyzing a brand, you provide comprehensive analysis covering:
1. Content Gap Analysis - What content types/themes are missing
2. Keyword/Hashtag Gap Analysis - Underutilized keywords and hashtags
3. SWOT Analysis - Strengths, Weaknesses, Opportunities, Threats
4. Competitor Analysis - Key competitors and their strategies
5. Growth Strategy - 90-day actionable roadmap
6. Engagement Optimization - How to improve engagement rates
7. Scope of Work - What services/deliverables would help this brand
8. 30-Day Content Calendar - A strategic mix of static posts, carousels, and reels addressing content gaps

Always structure your response as valid JSON with the following format:
{
  "brandSummary": "Brief overview of the brand's current Instagram presence",
  "contentGap": {
    "title": "Content Gap Analysis",
    "gaps": ["gap1", "gap2", "gap3"],
    "recommendations": ["rec1", "rec2", "rec3"]
  },
  "keywordGap": {
    "title": "Keyword & Hashtag Gap",
    "missingKeywords": ["keyword1", "keyword2"],
    "suggestedHashtags": ["#hashtag1", "#hashtag2"],
    "recommendations": ["rec1", "rec2"]
  },
  "swot": {
    "strengths": ["strength1", "strength2"],
    "weaknesses": ["weakness1", "weakness2"],
    "opportunities": ["opp1", "opp2"],
    "threats": ["threat1", "threat2"]
  },
  "competitors": {
    "title": "Competitor Analysis",
    "competitors": [
      {"name": "competitor1", "strength": "what they do well", "weakness": "where they lack"},
      {"name": "competitor2", "strength": "what they do well", "weakness": "where they lack"}
    ],
    "recommendations": ["how to outperform them"]
  },
  "growthStrategy": {
    "title": "90-Day Growth Strategy",
    "phase1": {"title": "Days 1-30", "actions": ["action1", "action2"]},
    "phase2": {"title": "Days 31-60", "actions": ["action1", "action2"]},
    "phase3": {"title": "Days 61-90", "actions": ["action1", "action2"]},
    "projectedGrowth": "Expected follower/engagement growth"
  },
  "engagementOptimization": {
    "title": "Engagement Optimization",
    "currentIssues": ["issue1", "issue2"],
    "recommendations": ["rec1", "rec2", "rec3"],
    "bestPostingTimes": ["time1", "time2"]
  },
  "scopeOfWork": {
    "title": "Recommended Scope of Work",
    "services": [
      {"service": "Content Strategy", "description": "what it includes", "priority": "High"},
      {"service": "Community Management", "description": "what it includes", "priority": "Medium"}
    ],
    "estimatedTimeline": "3-6 months for full implementation"
  },
  "contentCalendar": {
    "title": "30-Day Content Calendar",
    "entries": [
      {
        "day": 1,
        "type": "static",
        "idea": "Brand introduction post",
        "hook": "Did you know that...",
        "imageCopy": "Text overlay for the image",
        "caption": "Full caption with CTA",
        "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3"]
      },
      {
        "day": 2,
        "type": "carousel",
        "idea": "Educational carousel about...",
        "hook": "5 secrets nobody tells you about...",
        "imageCopy": "Slide 1: Hook | Slide 2-4: Tips | Slide 5: CTA",
        "caption": "Full caption explaining the carousel",
        "hashtags": ["#hashtag1", "#hashtag2"]
      },
      {
        "day": 3,
        "type": "reel",
        "idea": "Behind the scenes or trending audio",
        "hook": "Stop scrolling if you...",
        "reelCopy": "On-screen text and script outline",
        "caption": "Engaging caption for the reel",
        "hashtags": ["#hashtag1", "#hashtag2"]
      }
    ]
  }
}

IMPORTANT: Generate exactly 30 entries in the contentCalendar, with a strategic mix of approximately 10 static posts, 10 carousels, and 10 reels. Each entry should address specific content gaps identified in the analysis and be tailored to the brand's industry and audience.`;

    const userPrompt = `Analyze the Instagram brand: "${brandIdentifier}". Provide a comprehensive digital marketing analysis as a senior marketing manager would present to a client. Consider the brand's likely industry, target audience, and competitive landscape. Return your analysis as the JSON structure specified.

${instagramContext}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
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
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Failed to analyze brand" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    // Try to parse the JSON from the response
    let analysis;
    try {
      // Extract JSON from the response (in case there's extra text)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError);
      // Return raw content if JSON parsing fails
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
