import { AnalysisCard } from "./AnalysisCard";
import { StoryIdea } from "@/lib/api/analyze";
import { Badge } from "@/components/ui/badge";
import { BookOpen } from "lucide-react";

interface Props {
  data: { title: string; ideas: StoryIdea[] };
  delay?: number;
}

export function StoryIdeasCard({ data, delay }: Props) {
  return (
    <AnalysisCard title={data.title || "Story Ideas"} icon={<BookOpen className="h-5 w-5" />} delay={delay} className="lg:col-span-2">
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {data.ideas?.map((s, i) => (
          <div key={i} className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <Badge className="bg-primary/10 text-primary border-primary/30 text-xs">{s.type}</Badge>
              <span className="text-xs text-muted-foreground">{s.frames?.length || 0} frames</span>
            </div>
            <p className="text-sm font-medium mb-2">{s.hook}</p>
            <ol className="space-y-0.5 mb-2 text-xs text-muted-foreground list-decimal list-inside">
              {s.frames?.map((f, j) => <li key={j}>{f}</li>)}
            </ol>
            <div className="text-xs space-y-0.5 pt-2 border-t border-border/40">
              <div><span className="text-muted-foreground">CTA:</span> {s.cta}</div>
              {s.stickers?.length > 0 && (
                <div><span className="text-muted-foreground">Stickers:</span> {s.stickers.join(", ")}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </AnalysisCard>
  );
}
