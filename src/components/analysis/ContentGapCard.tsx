import { FileText, AlertCircle, Lightbulb } from "lucide-react";
import { AnalysisCard } from "./AnalysisCard";
import { Badge } from "@/components/ui/badge";

interface ContentGapCardProps {
  data: {
    title: string;
    gaps: string[];
    recommendations: string[];
  };
  delay?: number;
}

export function ContentGapCard({ data, delay }: ContentGapCardProps) {
  return (
    <AnalysisCard title={data.title} icon={<FileText className="h-5 w-5" />} delay={delay}>
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm font-medium text-muted-foreground">Content Gaps Identified</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.gaps.map((gap, i) => (
              <Badge key={i} variant="secondary" className="bg-destructive/10 text-destructive border-destructive/20">
                {gap}
              </Badge>
            ))}
          </div>
        </div>
        
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Recommendations</span>
          </div>
          <ul className="space-y-2">
            {data.recommendations.map((rec, i) => (
              <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AnalysisCard>
  );
}
