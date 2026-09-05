import { BrandAnalysis, InstagramData } from "@/lib/api/analyze";
import { ContentGapCard } from "./ContentGapCard";
import { KeywordGapCard } from "./KeywordGapCard";
import { SwotCard } from "./SwotCard";
import { CompetitorCard } from "./CompetitorCard";
import { GrowthStrategyCard } from "./GrowthStrategyCard";
import { EngagementCard } from "./EngagementCard";
import { ScopeOfWorkCard } from "./ScopeOfWorkCard";
import { ContentCalendarCard } from "./ContentCalendarCard";
import { InstagramProfileCard } from "./InstagramProfileCard";
import { BioRecommendationCard } from "./BioRecommendationCard";
import { HashtagStrategyCard } from "./HashtagStrategyCard";
import { ContentBucketsCard } from "./ContentBucketsCard";
import { PinterestIdeasCard } from "./PinterestIdeasCard";
import { StoryIdeasCard } from "./StoryIdeasCard";
import { AnalysisChat } from "./AnalysisChat";
import { Badge } from "@/components/ui/badge";
import { Instagram, ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateFullReportPDF } from "@/lib/reportPdf";
import { useToast } from "@/hooks/use-toast";

interface Props {
  analysis: BrandAnalysis;
  brandName: string;
  instagramData?: InstagramData;
  onReset: () => void;
  analysisId?: string | null;
  isAuthed?: boolean;
}

export function AnalysisDashboard({ analysis, brandName, instagramData, onReset, analysisId, isAuthed }: Props) {
  const { toast } = useToast();

  if (analysis.rawAnalysis) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onReset} className="gap-2"><ArrowLeft className="h-4 w-4" /> Analyze Another Brand</Button>
        <div className="p-6 rounded-xl bg-card border border-border">
          <h2 className="text-2xl font-bold mb-4">Analysis for {brandName}</h2>
          <pre className="whitespace-pre-wrap text-sm text-foreground/80">{analysis.rawAnalysis}</pre>
        </div>
      </div>
    );
  }

  const download = () => {
    try {
      generateFullReportPDF(brandName, analysis, instagramData);
      toast({ title: "Report downloaded", description: "Full PDF report saved." });
    } catch (e) {
      toast({ title: "Download failed", description: e instanceof Error ? e.message : "", variant: "destructive" });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-0 animate-fade-in">
        <div>
          <Button variant="ghost" onClick={onReset} className="gap-2 mb-2 -ml-4"><ArrowLeft className="h-4 w-4" /> Analyze Another Brand</Button>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30">
              <Instagram className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{brandName}</h1>
              <p className="text-muted-foreground text-sm">Instagram Strategy Analysis</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={download} variant="outline" className="gap-2"><Download className="h-4 w-4" /> Download Full Report</Button>
          <Badge className="bg-primary/10 text-primary border-primary/20 text-sm px-3 py-1">AI-Powered</Badge>
        </div>
      </div>

      {analysis.brandSummary && (
        <div className="p-6 rounded-xl bg-gradient-to-r from-card to-secondary/30 border border-border/50 opacity-0 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <p className="text-foreground/90 leading-relaxed">{analysis.brandSummary}</p>
        </div>
      )}

      {instagramData && <InstagramProfileCard data={instagramData} delay={150} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {analysis.contentGap && <ContentGapCard data={analysis.contentGap} delay={200} />}
        {analysis.keywordGap && <KeywordGapCard data={analysis.keywordGap} delay={250} />}
        {analysis.swot && <SwotCard data={analysis.swot} delay={300} />}
        {analysis.growthStrategy && <GrowthStrategyCard data={analysis.growthStrategy} delay={350} />}
        {analysis.competitors && <CompetitorCard data={analysis.competitors} delay={400} />}
        {analysis.engagementOptimization && <EngagementCard data={analysis.engagementOptimization} delay={450} />}
        {analysis.bioRecommendations && <BioRecommendationCard data={analysis.bioRecommendations} delay={500} />}
        {analysis.hashtagStrategy && <HashtagStrategyCard data={analysis.hashtagStrategy} delay={550} />}
        {analysis.contentBuckets && <ContentBucketsCard data={analysis.contentBuckets} delay={600} />}
        {analysis.storyIdeas && <StoryIdeasCard data={analysis.storyIdeas} delay={650} />}
        {analysis.pinterestIdeas && <PinterestIdeasCard data={analysis.pinterestIdeas} delay={700} />}
        {analysis.scopeOfWork && <ScopeOfWorkCard data={analysis.scopeOfWork} delay={750} />}
        {analysis.contentCalendar && (
          <ContentCalendarCard data={analysis.contentCalendar} delay={800} analysisId={analysisId} />
        )}
        <AnalysisChat analysis={analysis} brandName={brandName} analysisId={analysisId} isAuthed={!!isAuthed} />
      </div>
    </div>
  );
}
