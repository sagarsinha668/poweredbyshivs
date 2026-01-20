import { Users, TrendingUp, TrendingDown } from "lucide-react";
import { AnalysisCard } from "./AnalysisCard";
import { Badge } from "@/components/ui/badge";

interface CompetitorCardProps {
  data: {
    title: string;
    competitors: Array<{
      name: string;
      strength: string;
      weakness: string;
    }>;
    recommendations: string[];
  };
  delay?: number;
}

export function CompetitorCard({ data, delay }: CompetitorCardProps) {
  return (
    <AnalysisCard title={data.title} icon={<Users className="h-5 w-5" />} delay={delay}>
      <div className="space-y-4">
        <div className="space-y-3">
          {data.competitors.map((competitor, i) => (
            <div key={i} className="p-3 rounded-lg bg-secondary/50 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="font-medium">
                  {competitor.name}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-start gap-1">
                  <TrendingUp className="h-3 w-3 text-emerald-400 mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">{competitor.strength}</span>
                </div>
                <div className="flex items-start gap-1">
                  <TrendingDown className="h-3 w-3 text-rose-400 mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">{competitor.weakness}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <span className="text-sm font-medium text-muted-foreground block mb-2">How to Outperform</span>
          <ul className="space-y-1">
            {data.recommendations.map((rec, i) => (
              <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                <span className="text-primary mt-1">★</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AnalysisCard>
  );
}
