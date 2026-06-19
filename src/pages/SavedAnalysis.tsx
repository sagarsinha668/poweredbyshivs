import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AnalysisDashboard } from "@/components/analysis/AnalysisDashboard";
import { BrandAnalysis, InstagramData } from "@/lib/api/analyze";

export default function SavedAnalysis() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<BrandAnalysis | null>(null);
  const [brandName, setBrandName] = useState("");
  const [instagramData, setInstagramData] = useState<InstagramData | undefined>();
  const [isAuthed, setIsAuthed] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { navigate("/auth"); return; }
      setIsAuthed(true);
      const { data } = await supabase
        .from("analyses")
        .select("brand_name, analysis_json, instagram_data")
        .eq("id", id!)
        .maybeSingle();
      if (!data) { navigate("/my-analyses"); return; }
      setAnalysis(data.analysis_json as unknown as BrandAnalysis);
      setBrandName(data.brand_name);
      setInstagramData((data.instagram_data as unknown as InstagramData) || undefined);
    })();
  }, [id, navigate]);

  if (!analysis) return <div className="p-10 text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen bg-background p-6 md:p-10">
      <AnalysisDashboard
        analysis={analysis}
        brandName={brandName}
        instagramData={instagramData}
        onReset={() => navigate("/")}
        analysisId={id}
        isAuthed={isAuthed}
      />
    </div>
  );
}
