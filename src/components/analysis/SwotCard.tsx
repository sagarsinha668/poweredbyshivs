import { Target, TrendingUp, TrendingDown, AlertTriangle, Star } from "lucide-react";
import { AnalysisCard } from "./AnalysisCard";

interface SwotCardProps {
  data: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  delay?: number;
}

export function SwotCard({ data, delay }: SwotCardProps) {
  return (
    <AnalysisCard title="SWOT Analysis" icon={<Target className="h-5 w-5" />} delay={delay} className="lg:col-span-2">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
          <div className="flex items-center gap-2 mb-3">
            <Star className="h-4 w-4 text-emerald-400" />
            <span className="font-medium text-emerald-400">Strengths</span>
          </div>
          <ul className="space-y-2">
            {data.strengths.map((item, i) => (
              <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-lg bg-rose-500/5 border border-rose-500/20">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="h-4 w-4 text-rose-400" />
            <span className="font-medium text-rose-400">Weaknesses</span>
          </div>
          <ul className="space-y-2">
            {data.weaknesses.map((item, i) => (
              <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                <span className="text-rose-400 mt-0.5">✗</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="font-medium text-primary">Opportunities</span>
          </div>
          <ul className="space-y-2">
            {data.opportunities.map((item, i) => (
              <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                <span className="text-primary mt-0.5">→</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span className="font-medium text-amber-400">Threats</span>
          </div>
          <ul className="space-y-2">
            {data.threats.map((item, i) => (
              <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                <span className="text-amber-400 mt-0.5">⚠</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AnalysisCard>
  );
}
