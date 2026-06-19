import { AnalysisCard } from "./AnalysisCard";
import { PinterestIdea } from "@/lib/api/analyze";
import { Badge } from "@/components/ui/badge";
import { Pin } from "lucide-react";

interface Props {
  data: { title: string; ideas: PinterestIdea[] };
  delay?: number;
}

export function PinterestIdeasCard({ data, delay }: Props) {
  return (
    <AnalysisCard title={data.title || "Pinterest Ideas"} icon={<Pin className="h-5 w-5" />} delay={delay} className="lg:col-span-2">
      <div className="grid md:grid-cols-2 gap-3">
        {data.ideas?.map((p, i) => (
          <div key={i} className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="font-semibold text-sm flex-1">{p.title}</h4>
              <Badge variant="outline" className="text-xs shrink-0">{p.pinType}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mb-2">{p.description}</p>
            <div className="text-xs space-y-0.5">
              <div><span className="text-muted-foreground">Keyword:</span> <span className="text-primary">{p.targetKeyword}</span></div>
              <div><span className="text-muted-foreground">Board:</span> {p.board}</div>
            </div>
          </div>
        ))}
      </div>
    </AnalysisCard>
  );
}
