import { AnalysisCard } from "./AnalysisCard";
import { BioVariant } from "@/lib/api/analyze";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  data: { title: string; currentBioCritique?: string; variants: BioVariant[] };
  delay?: number;
}

export function BioRecommendationCard({ data, delay }: Props) {
  const { toast } = useToast();
  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Bio copied to clipboard" });
  };

  return (
    <AnalysisCard title={data.title || "Bio Recommendations"} icon={<User className="h-5 w-5" />} delay={delay} className="lg:col-span-2">
      {data.currentBioCritique && (
        <p className="text-sm text-muted-foreground mb-4 italic border-l-2 border-primary/40 pl-3">
          {data.currentBioCritique}
        </p>
      )}
      <div className="grid md:grid-cols-3 gap-4">
        {data.variants?.map((v, i) => (
          <div key={i} className="p-4 rounded-lg bg-background/50 border border-border/50 flex flex-col">
            <Badge variant="outline" className="mb-2 w-fit">Variant {i + 1}</Badge>
            <pre className="text-sm whitespace-pre-wrap font-sans flex-1 mb-3">{v.bio}</pre>
            <div className="text-xs text-muted-foreground space-y-1 mb-3">
              <div><span className="font-medium">Chars:</span> {v.characterCount}/150</div>
              <div><span className="font-medium">CTA:</span> {v.cta}</div>
              <div><span className="font-medium">Link:</span> {v.linkSuggestion}</div>
              <div className="pt-1 border-t border-border/40 mt-2"><span className="font-medium">Why:</span> {v.rationale}</div>
            </div>
            <Button size="sm" variant="outline" onClick={() => copy(v.bio)} className="gap-1">
              <Copy className="h-3 w-3" /> Copy
            </Button>
          </div>
        ))}
      </div>
    </AnalysisCard>
  );
}
