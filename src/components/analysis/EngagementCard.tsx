import { Heart, AlertCircle, Clock, Lightbulb } from "lucide-react";
import { AnalysisCard } from "./AnalysisCard";
import { Badge } from "@/components/ui/badge";

interface EngagementCardProps {
  data: {
    title: string;
    currentIssues: string[];
    recommendations: string[];
    bestPostingTimes: string[];
  };
  delay?: number;
}

export function EngagementCard({ data, delay }: EngagementCardProps) {
  return (
    <AnalysisCard title={data.title} icon={<Heart className="h-5 w-5" />} delay={delay}>
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-medium text-muted-foreground">Current Issues</span>
          </div>
          <ul className="space-y-1">
            {data.currentIssues.map((issue, i) => (
              <li key={i} className="text-sm text-foreground/80 flex items-start gap-2">
                <span className="text-amber-400 mt-1">•</span>
                {issue}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Recommendations</span>
          </div>
          <ul className="space-y-1">
            {data.recommendations.map((rec, i) => (
              <li key={i} className="text-sm text-foreground/80 flex items-start gap-2">
                <span className="text-primary mt-1">→</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-medium text-muted-foreground">Best Posting Times</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.bestPostingTimes.map((time, i) => (
              <Badge key={i} className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                {time}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </AnalysisCard>
  );
}
