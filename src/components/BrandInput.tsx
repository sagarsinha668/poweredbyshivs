import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Instagram, Search, Sparkles, Users, Settings2, ChevronDown } from "lucide-react";

interface BrandInputProps {
  onAnalyze: (
    brandName: string,
    instagramHandle?: string,
    options?: { competitors?: string[]; customInstructions?: string }
  ) => void;
  isLoading: boolean;
}

export function BrandInput({ onAnalyze, isLoading }: BrandInputProps) {
  const [brandName, setBrandName] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [competitors, setCompetitors] = useState("");
  const [customInstructions, setCustomInstructions] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (brandName.trim() || instagramHandle.trim()) {
      const competitorList = competitors
        .split(/[,\n]/)
        .map((c) => c.trim().replace(/^@/, ""))
        .filter(Boolean)
        .slice(0, 5);
      onAnalyze(brandName.trim(), instagramHandle.trim() || undefined, {
        competitors: competitorList.length ? competitorList : undefined,
        customInstructions: customInstructions.trim() || undefined,
      });
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Enter brand name (e.g., Nike, Apple, Tesla)"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="h-14 pl-12 pr-4 text-lg bg-card border-border"
            />
          </div>

          <div className="relative">
            <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Instagram handle (optional) e.g., @nike"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              className="h-14 pl-12 pr-4 text-lg bg-card border-border"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
          >
            <Settings2 className="h-4 w-4" />
            Advanced options
            <ChevronDown className={`h-4 w-4 transition ${showAdvanced ? "rotate-180" : ""}`} />
          </button>

          {showAdvanced && (
            <div className="space-y-4 p-4 rounded-xl border border-border bg-card/50">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Competitors (optional, comma-separated, max 5)
                </label>
                <Input
                  placeholder="e.g., @adidas, @puma, @underarmour"
                  value={competitors}
                  onChange={(e) => setCompetitors(e.target.value)}
                  className="bg-background"
                />
                <p className="text-xs text-muted-foreground">Leave empty to let AI auto-pick competitors.</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Custom instructions (optional)
                </label>
                <Textarea
                  placeholder="e.g., Focus on Indian market, premium tone, target Gen-Z, include Hindi captions..."
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  rows={3}
                  className="bg-background resize-none"
                />
              </div>
            </div>
          )}
        </div>

        <Button
          type="submit"
          variant="hero"
          size="xl"
          className="w-full"
          disabled={isLoading || (!brandName.trim() && !instagramHandle.trim())}
        >
          {isLoading ? (
            <>
              <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Analyzing Brand...
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              Analyze Instagram Strategy
            </>
          )}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Content gaps, SWOT, competitors, bio, hashtags, calendar, story & Pinterest ideas, growth plan
      </p>
    </div>
  );
}
