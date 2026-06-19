import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AnalysisCardProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
  delay?: number;
  actions?: ReactNode;
}

export function AnalysisCard({ title, icon, children, className, delay = 0, actions }: AnalysisCardProps) {
  return (
    <Card
      className={cn(
        "bg-card border-border/50 shadow-card hover:border-primary/30 transition-all duration-300 opacity-0 animate-fade-in",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <CardHeader className="pb-3 flex flex-row items-start justify-between gap-3 space-y-0">
        <CardTitle className="flex items-center gap-3 text-lg">
          <span className="p-2 rounded-lg bg-primary/10 text-primary">{icon}</span>
          {title}
        </CardTitle>
        {actions}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
