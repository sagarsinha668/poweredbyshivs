import { Rocket, Calendar, TrendingUp } from "lucide-react";
import { AnalysisCard } from "./AnalysisCard";
import { Badge } from "@/components/ui/badge";

interface GrowthStrategyCardProps {
  data: {
    title: string;
    phase1: { title: string; actions: string[] };
    phase2: { title: string; actions: string[] };
    phase3: { title: string; actions: string[] };
    projectedGrowth: string;
  };
  delay?: number;
}

export function GrowthStrategyCard({ data, delay }: GrowthStrategyCardProps) {
  const phases = [
    { data: data.phase1, color: "primary" },
    { data: data.phase2, color: "accent" },
    { data: data.phase3, color: "chart-2" },
  ];

  return (
    <AnalysisCard title={data.title} icon={<Rocket className="h-5 w-5" />} delay={delay} className="lg:col-span-2">
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {phases.map((phase, i) => (
            <div key={i} className="p-4 rounded-lg bg-secondary/30 border border-border/50 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" style={{ opacity: 1 - i * 0.25 }} />
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="font-medium text-sm">{phase.data.title}</span>
              </div>
              <ul className="space-y-2">
                {phase.data.actions.map((action, j) => (
                  <li key={j} className="text-sm text-foreground/80 flex items-start gap-2">
                    <span className="text-primary mt-0.5 text-xs">{j + 1}.</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20 flex items-center gap-3">
          <TrendingUp className="h-6 w-6 text-primary" />
          <div>
            <span className="text-sm font-medium text-muted-foreground">Projected Growth</span>
            <p className="text-foreground font-medium">{data.projectedGrowth}</p>
          </div>
        </div>
      </div>
    </AnalysisCard>
  );
}
