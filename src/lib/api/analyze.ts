import { supabase } from "@/integrations/supabase/client";

export interface ContentCalendarEntry {
  day: number;
  type: "static" | "carousel" | "reel";
  idea: string;
  hook: string;
  imageCopy?: string;
  reelCopy?: string;
  caption: string;
  hashtags: string[];
}

export interface BrandAnalysis {
  brandSummary: string;
  contentGap: {
    title: string;
    gaps: string[];
    recommendations: string[];
  };
  keywordGap: {
    title: string;
    missingKeywords: string[];
    suggestedHashtags: string[];
    recommendations: string[];
  };
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  competitors: {
    title: string;
    competitors: Array<{
      name: string;
      strength: string;
      weakness: string;
    }>;
    recommendations: string[];
  };
  growthStrategy: {
    title: string;
    phase1: { title: string; actions: string[] };
    phase2: { title: string; actions: string[] };
    phase3: { title: string; actions: string[] };
    projectedGrowth: string;
  };
  engagementOptimization: {
    title: string;
    currentIssues: string[];
    recommendations: string[];
    bestPostingTimes: string[];
  };
  scopeOfWork: {
    title: string;
    services: Array<{
      service: string;
      description: string;
      priority: string;
    }>;
    estimatedTimeline: string;
  };
  contentCalendar?: {
    title: string;
    entries: ContentCalendarEntry[];
  };
  rawAnalysis?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  analysis: BrandAnalysis;
  brandName: string;
  error?: string;
}

export interface InstagramData {
  username: string;
  fullName?: string;
  bio?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
  isVerified?: boolean;
  engagementRate?: number;
}

export async function analyzeBrand(
  brandName: string, 
  instagramHandle?: string,
  instagramData?: InstagramData
): Promise<AnalyzeResponse> {
  const { data, error } = await supabase.functions.invoke<AnalyzeResponse>("analyze-brand", {
    body: { brandName, instagramHandle, instagramData },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("No data received from analysis");
  }

  return data;
}
