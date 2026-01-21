import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InstagramData {
  username: string;
  fullName?: string;
  bio?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
  isVerified?: boolean;
  profilePicUrl?: string;
  recentPosts?: Array<{
    caption?: string;
    likeCount?: number;
    commentCount?: number;
    type?: string;
    timestamp?: string;
  }>;
  engagementRate?: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { instagramHandle } = await req.json();

    if (!instagramHandle) {
      return new Response(
        JSON.stringify({ success: false, error: "Instagram handle is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
    if (!apiKey) {
      console.error("FIRECRAWL_API_KEY not configured");
      return new Response(
        JSON.stringify({ success: false, error: "Firecrawl connector not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Clean the handle
    let cleanHandle = instagramHandle.trim();
    if (cleanHandle.startsWith("@")) {
      cleanHandle = cleanHandle.substring(1);
    }
    if (cleanHandle.includes("instagram.com/")) {
      cleanHandle = cleanHandle.split("instagram.com/")[1].split("/")[0].split("?")[0];
    }

    const instagramUrl = `https://www.instagram.com/${cleanHandle}/`;
    console.log("Scraping Instagram profile:", instagramUrl);

    // Use Firecrawl to scrape the Instagram profile
    const response = await fetch("https://api.firecrawl.dev/v1/scrape", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: instagramUrl,
        formats: ["markdown", "html"],
        onlyMainContent: false,
        waitFor: 3000,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Firecrawl API error:", data);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: data.error || `Firecrawl request failed with status ${response.status}` 
        }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Extract data from the scraped content
    const markdown = data.data?.markdown || data.markdown || "";
    const html = data.data?.html || data.html || "";
    const metadata = data.data?.metadata || data.metadata || {};

    // Parse Instagram data from the scraped content
    const instagramData: InstagramData = {
      username: cleanHandle,
    };

    // Try to extract follower count from markdown/html
    const followerMatch = markdown.match(/(\d+(?:,\d+)*(?:\.\d+)?[KkMm]?)\s*(?:followers|Followers)/i) ||
                          html.match(/(\d+(?:,\d+)*(?:\.\d+)?[KkMm]?)\s*(?:followers|Followers)/i);
    if (followerMatch) {
      instagramData.followerCount = parseCount(followerMatch[1]);
    }

    // Try to extract following count
    const followingMatch = markdown.match(/(\d+(?:,\d+)*(?:\.\d+)?[KkMm]?)\s*(?:following|Following)/i) ||
                           html.match(/(\d+(?:,\d+)*(?:\.\d+)?[KkMm]?)\s*(?:following|Following)/i);
    if (followingMatch) {
      instagramData.followingCount = parseCount(followingMatch[1]);
    }

    // Try to extract post count
    const postMatch = markdown.match(/(\d+(?:,\d+)*)\s*(?:posts|Posts)/i) ||
                      html.match(/(\d+(?:,\d+)*)\s*(?:posts|Posts)/i);
    if (postMatch) {
      instagramData.postCount = parseCount(postMatch[1]);
    }

    // Extract bio if available
    const bioMatch = markdown.match(/bio[:\s]*["']?([^"'\n]+)["']?/i);
    if (bioMatch) {
      instagramData.bio = bioMatch[1].trim();
    }

    // Check for verification
    instagramData.isVerified = markdown.toLowerCase().includes("verified") || 
                                html.toLowerCase().includes("verified");

    // Use metadata title for full name
    if (metadata.title) {
      const nameMatch = metadata.title.match(/^([^(|@]+)/);
      if (nameMatch) {
        instagramData.fullName = nameMatch[1].trim();
      }
    }

    // Calculate estimated engagement rate if we have follower data
    if (instagramData.followerCount && instagramData.followerCount > 0) {
      // Estimate based on industry averages if we can't get actual post data
      // Average Instagram engagement rate is 1-3% for most accounts
      instagramData.engagementRate = estimateEngagementRate(instagramData.followerCount);
    }

    console.log("Extracted Instagram data:", instagramData);

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: instagramData,
        rawMarkdown: markdown.substring(0, 2000), // Include partial raw data for context
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error scraping Instagram:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to scrape Instagram" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function parseCount(countStr: string): number {
  if (!countStr) return 0;
  
  // Remove commas
  let cleaned = countStr.replace(/,/g, "");
  
  // Handle K/M suffixes
  const multiplier = cleaned.match(/[KkMm]$/);
  if (multiplier) {
    cleaned = cleaned.replace(/[KkMm]$/, "");
    const num = parseFloat(cleaned);
    if (multiplier[0].toLowerCase() === "k") {
      return Math.round(num * 1000);
    } else if (multiplier[0].toLowerCase() === "m") {
      return Math.round(num * 1000000);
    }
  }
  
  return parseInt(cleaned, 10) || 0;
}

function estimateEngagementRate(followers: number): number {
  // Engagement rate tends to decrease with follower count
  if (followers < 1000) return 8.0;
  if (followers < 5000) return 5.7;
  if (followers < 10000) return 4.0;
  if (followers < 100000) return 2.4;
  if (followers < 1000000) return 1.8;
  return 1.1;
}
