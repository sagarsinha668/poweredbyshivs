import { supabase } from "@/integrations/supabase/client";

export interface InstagramData {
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

export interface ScrapeResponse {
  success: boolean;
  data?: InstagramData;
  rawMarkdown?: string;
  error?: string;
}

export async function scrapeInstagramProfile(instagramHandle: string): Promise<ScrapeResponse> {
  const { data, error } = await supabase.functions.invoke<ScrapeResponse>("scrape-instagram", {
    body: { instagramHandle },
  });

  if (error) {
    console.error("Error scraping Instagram:", error);
    return { success: false, error: error.message };
  }

  if (!data) {
    return { success: false, error: "No data received from scraping" };
  }

  return data;
}
