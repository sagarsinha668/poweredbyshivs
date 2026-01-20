import { Hash, Target, Sparkles } from "lucide-react";
import { AnalysisCard } from "./AnalysisCard";
import { Badge } from "@/components/ui/badge";

interface KeywordGapCardProps {
  data: {
    title: string;
    missingKeywords: string[];
    suggestedHashtags: string[];
    recommendations: string[];
  };
  delay?: number;
}

export function KeywordGapCard({ data, delay }: KeywordGapCardProps) {
  return (
    <AnalysisCard title={data.title} icon={<Hash className="h-5 w-5" />} delay={delay}>
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-medium text-muted-foreground">Missing Keywords</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.missingKeywords.map((keyword, i) => (
              <Badge key={i} variant="outline" className="border-amber-500/30 text-amber-400">
                {keyword}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Suggested Hashtags</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.suggestedHashtags.map((tag, i) => (
              <Badge key={i} className="bg-primary/10 text-primary border-primary/20">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-sm font-medium text-muted-foreground block mb-2">Strategy Tips</span>
          <ul className="space-y-1">
            {data.recommendations.map((rec, i) => (
              <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                <span className="text-primary mt-1">→</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AnalysisCard>
  );
}
