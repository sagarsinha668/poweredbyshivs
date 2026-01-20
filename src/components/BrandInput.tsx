import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Instagram, Search, Sparkles } from "lucide-react";

interface BrandInputProps {
  onAnalyze: (brandName: string, instagramHandle?: string) => void;
  isLoading: boolean;
}

export function BrandInput({ onAnalyze, isLoading }: BrandInputProps) {
  const [brandName, setBrandName] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (brandName.trim() || instagramHandle.trim()) {
      onAnalyze(brandName.trim(), instagramHandle.trim() || undefined);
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
              className="h-14 pl-12 pr-4 text-lg bg-card border-border focus:border-primary focus:ring-primary/20"
            />
          </div>
          
          <div className="relative">
            <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Instagram handle (optional) e.g., @nike"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              className="h-14 pl-12 pr-4 text-lg bg-card border-border focus:border-primary focus:ring-primary/20"
            />
          </div>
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
        Get comprehensive content gap analysis, SWOT, competitor insights, and growth strategy
      </p>
    </div>
  );
}
