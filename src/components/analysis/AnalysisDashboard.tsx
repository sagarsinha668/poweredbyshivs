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
import { Badge } from "@/components/ui/badge";
import { Instagram, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AnalysisDashboardProps {
  analysis: BrandAnalysis;
  brandName: string;
  instagramData?: InstagramData;
  onReset: () => void;
}

export function AnalysisDashboard({ analysis, brandName, instagramData, onReset }: AnalysisDashboardProps) {
  // If we only have raw analysis, show it
  if (analysis.rawAnalysis) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onReset} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Analyze Another Brand
        </Button>
        <div className="p-6 rounded-xl bg-card border border-border">
          <h2 className="text-2xl font-bold mb-4">Analysis for {brandName}</h2>
          <pre className="whitespace-pre-wrap text-sm text-foreground/80">{analysis.rawAnalysis}</pre>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-0 animate-fade-in">
        <div>
          <Button variant="ghost" onClick={onReset} className="gap-2 mb-2 -ml-4">
            <ArrowLeft className="h-4 w-4" />
            Analyze Another Brand
          </Button>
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
        <Badge className="bg-primary/10 text-primary border-primary/20 text-sm px-3 py-1">
          AI-Powered Analysis
        </Badge>
      </div>

      {/* Brand Summary */}
      {analysis.brandSummary && (
        <div className="p-6 rounded-xl bg-gradient-to-r from-card to-secondary/30 border border-border/50 opacity-0 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <p className="text-foreground/90 leading-relaxed">{analysis.brandSummary}</p>
        </div>
      )}

      {/* Instagram Profile Data */}
      {instagramData && <InstagramProfileCard data={instagramData} delay={150} />}

      {/* Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {analysis.contentGap && <ContentGapCard data={analysis.contentGap} delay={200} />}
        {analysis.keywordGap && <KeywordGapCard data={analysis.keywordGap} delay={300} />}
        {analysis.swot && <SwotCard data={analysis.swot} delay={400} />}
        {analysis.growthStrategy && <GrowthStrategyCard data={analysis.growthStrategy} delay={500} />}
        {analysis.competitors && <CompetitorCard data={analysis.competitors} delay={600} />}
        {analysis.engagementOptimization && <EngagementCard data={analysis.engagementOptimization} delay={700} />}
        {analysis.scopeOfWork && <ScopeOfWorkCard data={analysis.scopeOfWork} delay={800} />}
        {analysis.contentCalendar && <ContentCalendarCard data={analysis.contentCalendar} delay={900} />}
      </div>
    </div>
  );
}
