import { Briefcase, Clock, ChevronRight } from "lucide-react";
import { AnalysisCard } from "./AnalysisCard";
import { Badge } from "@/components/ui/badge";

interface ScopeOfWorkCardProps {
  data: {
    title: string;
    services: Array<{
      service: string;
      description: string;
      priority: string;
    }>;
    estimatedTimeline: string;
  };
  delay?: number;
}

const priorityColors: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  low: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export function ScopeOfWorkCard({ data, delay }: ScopeOfWorkCardProps) {
  return (
    <AnalysisCard title={data.title} icon={<Briefcase className="h-5 w-5" />} delay={delay}>
      <div className="space-y-4">
        <div className="space-y-3">
          {data.services.map((service, i) => (
            <div key={i} className="p-3 rounded-lg bg-secondary/30 border border-border/50">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">{service.service}</span>
                </div>
                <Badge className={priorityColors[service.priority.toLowerCase()] || priorityColors.medium}>
                  {service.priority}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground ml-6">{service.description}</p>
            </div>
          ))}
        </div>

        <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 flex items-center gap-3">
          <Clock className="h-5 w-5 text-primary" />
          <div>
            <span className="text-xs text-muted-foreground">Estimated Timeline</span>
            <p className="text-sm font-medium">{data.estimatedTimeline}</p>
          </div>
        </div>
      </div>
    </AnalysisCard>
  );
}
