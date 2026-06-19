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

export interface BioVariant {
  bio: string;
  characterCount: number;
  cta: string;
  linkSuggestion: string;
  rationale: string;
}

export interface HashtagItem { tag: string; estimatedPosts: string; note: string; }

export interface ContentBucket {
  name: string;
  allocation: number;
  purpose: string;
  sampleIdeas: string[];
}

export interface PinterestIdea {
  title: string;
  description: string;
  targetKeyword: string;
  board: string;
  pinType: string;
}

export interface StoryIdea {
  type: string;
  hook: string;
  frames: string[];
  cta: string;
  stickers: string[];
}

export interface BrandAnalysis {
  brandSummary: string;
  contentGap: { title: string; gaps: string[]; recommendations: string[]; };
  keywordGap: { title: string; missingKeywords: string[]; suggestedHashtags: string[]; recommendations: string[]; };
  swot: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[]; };
  competitors: {
    title: string;
    competitors: Array<{ name: string; strength: string; weakness: string; followers?: string; keyTactic?: string; }>;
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
    title: string; currentIssues: string[]; recommendations: string[]; bestPostingTimes: string[];
  };
  scopeOfWork: {
    title: string;
    services: Array<{ service: string; description: string; priority: string; }>;
    estimatedTimeline: string;
  };
  bioRecommendations?: {
    title: string; currentBioCritique?: string; variants: BioVariant[];
  };
  hashtagStrategy?: {
    title: string;
    mega: HashtagItem[]; macro: HashtagItem[]; micro: HashtagItem[]; branded: HashtagItem[];
    usageTips: string[];
  };
  contentBuckets?: { title: string; buckets: ContentBucket[]; };
  pinterestIdeas?: { title: string; ideas: PinterestIdea[]; };
  storyIdeas?: { title: string; ideas: StoryIdea[]; };
  contentCalendar?: { title: string; entries: ContentCalendarEntry[]; };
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

export interface AnalyzeOptions {
  competitors?: string[];
  customInstructions?: string;
}

export async function analyzeBrand(
  brandName: string,
  instagramHandle?: string,
  instagramData?: InstagramData,
  options?: AnalyzeOptions
): Promise<AnalyzeResponse> {
  const { data, error } = await supabase.functions.invoke<AnalyzeResponse>("analyze-brand", {
    body: {
      brandName,
      instagramHandle,
      instagramData,
      competitors: options?.competitors,
      customInstructions: options?.customInstructions,
    },
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No data received");
  return data;
}
