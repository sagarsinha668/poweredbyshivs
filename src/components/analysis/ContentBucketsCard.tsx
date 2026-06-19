import { AnalysisCard } from "./AnalysisCard";
import { ContentBucket } from "@/lib/api/analyze";
import { Progress } from "@/components/ui/progress";
import { LayoutGrid } from "lucide-react";

interface Props {
  data: { title: string; buckets: ContentBucket[] };
  delay?: number;
}

export function ContentBucketsCard({ data, delay }: Props) {
  return (
    <AnalysisCard title={data.title || "Content Buckets"} icon={<LayoutGrid className="h-5 w-5" />} delay={delay} className="lg:col-span-2">
      <div className="grid md:grid-cols-2 gap-4">
        {data.buckets?.map((b, i) => (
          <div key={i} className="p-4 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold">{b.name}</h4>
              <span className="text-sm font-mono text-primary">{b.allocation}%</span>
            </div>
            <Progress value={b.allocation} className="h-2 mb-3" />
            <p className="text-sm text-muted-foreground mb-3">{b.purpose}</p>
            <ul className="space-y-1">
              {b.sampleIdeas?.map((idea, j) => (
                <li key={j} className="text-sm flex gap-2"><span className="text-primary">›</span>{idea}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </AnalysisCard>
  );
}
