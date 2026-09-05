import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BrandInput } from "@/components/BrandInput";
import { AnalysisDashboard } from "@/components/analysis/AnalysisDashboard";
import { analyzeBrand, BrandAnalysis, InstagramData } from "@/lib/api/analyze";
import { scrapeInstagramProfile } from "@/lib/api/instagram";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Instagram, TrendingUp, Target, Users, Sparkles, LogIn, LogOut, FolderOpen, LayoutDashboard } from "lucide-react";

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [analysis, setAnalysis] = useState<BrandAnalysis | null>(null);
  const [brandName, setBrandName] = useState("");
  const [instagramData, setInstagramData] = useState<InstagramData | undefined>();
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id || null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUserId(session?.user.id || null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleAnalyze = async (
    name: string,
    handle?: string,
    options?: { competitors?: string[]; customInstructions?: string }
  ) => {
    setIsLoading(true);
    setLoadingMessage("Initializing…");
    try {
      let scrapedData: InstagramData | undefined;
      if (handle) {
        setLoadingMessage("Fetching live Instagram data…");
        try {
          const r = await scrapeInstagramProfile(handle);
          if (r.success && r.data) {
            scrapedData = r.data;
            setInstagramData(scrapedData);
            toast({ title: "Instagram data fetched", description: `@${r.data.username} · ${r.data.followerCount?.toLocaleString() || "?"} followers` });
          }
        } catch (e) { console.warn(e); }
      }

      setLoadingMessage("Running AI analysis…");
      const result = await analyzeBrand(name, handle, scrapedData, options);
      if (result.success && result.analysis) {
        setAnalysis(result.analysis);
        setBrandName(result.brandName);

        if (userId) {
          const { data: ins, error } = await supabase
            .from("analyses")
            .insert({
              user_id: userId,
              brand_name: result.brandName,
              instagram_handle: handle || null,
              analysis_json: result.analysis as any,
              instagram_data: (scrapedData as any) ?? null,
            })
            .select("id")
            .single();
          if (!error && ins) setAnalysisId(ins.id);
        }
      } else {
        toast({ title: "Analysis failed", description: result.error || "Try again.", variant: "destructive" });
      }
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
      setLoadingMessage("");
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setBrandName("");
    setInstagramData(undefined);
    setAnalysisId(null);
  };

  const signOut = async () => { await supabase.auth.signOut(); toast({ title: "Signed out" }); };

  const Nav = () => (
    <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
      {userId ? (
        <>
          <Link to="/dashboard"><Button size="sm" className="gap-1"><LayoutDashboard className="h-4 w-4" /> Manager dashboard</Button></Link>
          <Link to="/my-analyses"><Button size="sm" variant="outline" className="gap-1"><FolderOpen className="h-4 w-4" /> My Analyses</Button></Link>
          <Button size="sm" variant="ghost" onClick={signOut} className="gap-1"><LogOut className="h-4 w-4" /> Sign out</Button>
        </>
      ) : (
        <Link to="/auth"><Button size="sm" variant="outline" className="gap-1"><LogIn className="h-4 w-4" /> Sign in</Button></Link>
      )}
    </div>
  );

  if (analysis) {
    return (
      <div className="min-h-screen bg-background p-6 md:p-10 relative">
        <Nav />
        <AnalysisDashboard
          analysis={analysis}
          brandName={brandName}
          instagramData={instagramData}
          onReset={handleReset}
          analysisId={analysisId}
          isAuthed={!!userId}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Nav />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(174_72%_50%/0.08),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(200_80%_50%/0.05),transparent_50%)]" />

      <div className="relative z-10 container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm mb-6 opacity-0 animate-fade-in">
            <Sparkles className="h-4 w-4" /> AI-Powered Instagram Analysis
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 opacity-0 animate-fade-in" style={{ animationDelay: "100ms" }}>
            <span className="bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">Instagram Brand</span>
            <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Strategy Analyzer</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 opacity-0 animate-fade-in" style={{ animationDelay: "200ms" }}>
            Bio, hashtags, content buckets, calendar, story & Pinterest ideas, competitor benchmarks and a 90-day plan — built like a senior marketing manager would deliver.
          </p>
          <div className="opacity-0 animate-fade-in" style={{ animationDelay: "300ms" }}>
            <BrandInput onAnalyze={handleAnalyze} isLoading={isLoading} />
            {loadingMessage && <p className="mt-3 text-sm text-muted-foreground">{loadingMessage}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto opacity-0 animate-fade-in" style={{ animationDelay: "400ms" }}>
          {[
            { icon: Target, title: "Content & Bio", desc: "Buckets, bio variants, hashtag tiers" },
            { icon: TrendingUp, title: "Growth Plan", desc: "90-day roadmap + chat strategist" },
            { icon: Users, title: "Competitors", desc: "Auto-pick or add your own" },
            { icon: Instagram, title: "Calendar & Stories", desc: "30-day calendar + story scripts" },
          ].map((f, i) => (
            <div key={i} className="p-5 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 hover:bg-card transition-all duration-300 group">
              <f.icon className="h-8 w-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-16">Powered by AI • Senior Digital Marketing Insights</p>
      </div>
    </div>
  );
};

export default Index;
