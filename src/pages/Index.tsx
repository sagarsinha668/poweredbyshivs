import { useState } from "react";
import { BrandInput } from "@/components/BrandInput";
import { AnalysisDashboard } from "@/components/analysis/AnalysisDashboard";
import { analyzeBrand, BrandAnalysis, InstagramData } from "@/lib/api/analyze";
import { scrapeInstagramProfile } from "@/lib/api/instagram";
import { useToast } from "@/hooks/use-toast";
import { Instagram, TrendingUp, Target, Users, Sparkles } from "lucide-react";

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [analysis, setAnalysis] = useState<BrandAnalysis | null>(null);
  const [brandName, setBrandName] = useState("");
  const [instagramData, setInstagramData] = useState<InstagramData | undefined>();
  const { toast } = useToast();

  const handleAnalyze = async (name: string, handle?: string) => {
    setIsLoading(true);
    setLoadingMessage("Initializing analysis...");
    
    try {
      let scrapedData: InstagramData | undefined;
      
      // Try to scrape real Instagram data if a handle is provided
      if (handle) {
        setLoadingMessage("Fetching live Instagram data...");
        try {
          const scrapeResult = await scrapeInstagramProfile(handle);
          if (scrapeResult.success && scrapeResult.data) {
            scrapedData = scrapeResult.data;
            setInstagramData(scrapedData);
            toast({
              title: "Instagram Data Fetched",
              description: `Found @${scrapeResult.data.username} with ${scrapeResult.data.followerCount?.toLocaleString() || "unknown"} followers`,
            });
          }
        } catch (scrapeError) {
          console.warn("Could not scrape Instagram data:", scrapeError);
          // Continue with analysis even if scraping fails
        }
      }

      setLoadingMessage("Running AI analysis...");
      const result = await analyzeBrand(name, handle, scrapedData);
      
      if (result.success && result.analysis) {
        setAnalysis(result.analysis);
        setBrandName(result.brandName);
      } else {
        toast({
          title: "Analysis Failed",
          description: result.error || "Could not analyze the brand. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to analyze brand",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setLoadingMessage("");
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setBrandName("");
    setInstagramData(undefined);
  };

  if (analysis) {
    return (
      <div className="min-h-screen bg-background p-6 md:p-10">
        <AnalysisDashboard 
          analysis={analysis} 
          brandName={brandName} 
          instagramData={instagramData}
          onReset={handleReset} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(174_72%_50%/0.08),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(200_80%_50%/0.05),transparent_50%)]" />
      
      <div className="relative z-10 container mx-auto px-4 py-16 md:py-24">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm mb-6 opacity-0 animate-fade-in">
            <Sparkles className="h-4 w-4" />
            AI-Powered Instagram Analysis
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-6 opacity-0 animate-fade-in" style={{ animationDelay: "100ms" }}>
            <span className="bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
              Instagram Brand
            </span>
            <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Strategy Analyzer
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 opacity-0 animate-fade-in" style={{ animationDelay: "200ms" }}>
            Get comprehensive analysis of any brand's Instagram presence. 
            Identify content gaps, analyze competitors, and receive actionable growth strategies.
          </p>

          <div className="opacity-0 animate-fade-in" style={{ animationDelay: "300ms" }}>
            <BrandInput onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto opacity-0 animate-fade-in" style={{ animationDelay: "400ms" }}>
          {[
            { icon: Target, title: "Content Gap Analysis", desc: "Identify missing content opportunities" },
            { icon: TrendingUp, title: "Growth Strategy", desc: "90-day actionable roadmap" },
            { icon: Users, title: "Competitor Analysis", desc: "Benchmark against industry leaders" },
            { icon: Instagram, title: "SWOT Analysis", desc: "Strengths, weaknesses & more" },
          ].map((feature, i) => (
            <div
              key={i}
              className="p-5 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 hover:bg-card transition-all duration-300 group"
            >
              <feature.icon className="h-8 w-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-semibold mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <p className="text-center text-sm text-muted-foreground mt-16 opacity-0 animate-fade-in" style={{ animationDelay: "500ms" }}>
          Powered by AI • Senior Digital Marketing Insights
        </p>
      </div>
    </div>
  );
};

export default Index;
