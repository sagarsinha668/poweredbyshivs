import { AnalysisCard } from "./AnalysisCard";
import { HashtagItem } from "@/lib/api/analyze";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Hash, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  data: {
    title: string;
    mega: HashtagItem[]; macro: HashtagItem[]; micro: HashtagItem[]; branded: HashtagItem[];
    usageTips: string[];
  };
  delay?: number;
}

const tiers: Array<{ key: "mega" | "macro" | "micro" | "branded"; label: string; color: string }> = [
  { key: "mega", label: "Mega (1M+)", color: "bg-red-500/10 text-red-400 border-red-500/30" },
  { key: "macro", label: "Macro (100K-1M)", color: "bg-orange-500/10 text-orange-400 border-orange-500/30" },
  { key: "micro", label: "Micro (10K-100K)", color: "bg-green-500/10 text-green-400 border-green-500/30" },
  { key: "branded", label: "Niche / Branded", color: "bg-primary/10 text-primary border-primary/30" },
];

export function HashtagStrategyCard({ data, delay }: Props) {
  const { toast } = useToast();
  const copyTier = (items: HashtagItem[], label: string) => {
    const text = items.map((i) => i.tag).join(" ");
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: `${label} hashtags copied` });
  };
  const copyAll = () => {
    const all = [...(data.mega || []), ...(data.macro || []), ...(data.micro || []), ...(data.branded || [])]
      .map((i) => i.tag).join(" ");
    navigator.clipboard.writeText(all);
    toast({ title: "Copied", description: "All hashtags copied" });
  };

  return (
    <AnalysisCard
      title={data.title || "Hashtag Strategy"}
      icon={<Hash className="h-5 w-5" />}
      delay={delay}
      className="lg:col-span-2"
      actions={<Button size="sm" variant="outline" onClick={copyAll} className="gap-1"><Copy className="h-3 w-3" /> Copy all</Button>}
    >
      <div className="space-y-5">
        {tiers.map((t) => {
          const items = (data[t.key] || []) as HashtagItem[];
          if (!items.length) return null;
          return (
            <div key={t.key}>
              <div className="flex items-center justify-between mb-2">
                <Badge className={t.color}>{t.label}</Badge>
                <Button size="sm" variant="ghost" onClick={() => copyTier(items, t.label)} className="h-7 gap-1 text-xs">
                  <Copy className="h-3 w-3" /> Copy tier
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((h, i) => (
                  <span key={i} title={h.note} className="text-xs px-2 py-1 rounded-md bg-background/60 border border-border/50 hover:border-primary/40 cursor-help">
                    {h.tag} <span className="text-muted-foreground">· {h.estimatedPosts}</span>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        {data.usageTips?.length > 0 && (
          <div className="pt-3 border-t border-border/40">
            <p className="text-sm font-medium mb-2">Usage Tips</p>
            <ul className="space-y-1">
              {data.usageTips.map((tip, i) => (
                <li key={i} className="text-sm text-muted-foreground flex gap-2"><span className="text-primary">•</span>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AnalysisCard>
  );
}
