import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { BrandAnalysis, InstagramData } from "@/lib/api/analyze";

export function generateFullReportPDF(
  brandName: string,
  analysis: BrandAnalysis,
  instagramData?: InstagramData
) {
  const doc = new jsPDF();
  let y = 20;
  const left = 14;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  const ensureSpace = (h: number) => {
    if (y + h > pageH - 15) { doc.addPage(); y = 20; }
  };
  const heading = (txt: string) => {
    ensureSpace(14);
    doc.setFillColor(20, 184, 166);
    doc.rect(left, y - 5, pageW - 28, 9, "F");
    doc.setTextColor(255);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(txt, left + 2, y + 1);
    y += 10;
    doc.setTextColor(0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
  };
  const para = (txt: string) => {
    if (!txt) return;
    const lines = doc.splitTextToSize(txt, pageW - 28);
    ensureSpace(lines.length * 5 + 2);
    doc.text(lines, left, y);
    y += lines.length * 5 + 2;
  };
  const bullets = (items?: string[]) => {
    items?.forEach((i) => para("• " + i));
  };
  const sub = (txt: string) => {
    ensureSpace(8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(txt, left, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
  };

  // Cover
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("Instagram Strategy Report", left, y);
  y += 10;
  doc.setFontSize(16);
  doc.text(brandName, left, y);
  y += 8;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(new Date().toLocaleDateString(), left, y);
  y += 10;

  if (instagramData) {
    heading("Live Instagram Metrics");
    para(`@${instagramData.username}`);
    para(`Followers: ${instagramData.followerCount?.toLocaleString() ?? "—"}`);
    para(`Following: ${instagramData.followingCount?.toLocaleString() ?? "—"}`);
    para(`Posts: ${instagramData.postCount?.toLocaleString() ?? "—"}`);
    para(`Engagement Rate: ${instagramData.engagementRate?.toFixed(1) ?? "—"}%`);
    if (instagramData.bio) para(`Bio: ${instagramData.bio}`);
  }

  if (analysis.brandSummary) {
    heading("Executive Summary");
    para(analysis.brandSummary);
  }

  if (analysis.swot) {
    heading("SWOT Analysis");
    sub("Strengths"); bullets(analysis.swot.strengths);
    sub("Weaknesses"); bullets(analysis.swot.weaknesses);
    sub("Opportunities"); bullets(analysis.swot.opportunities);
    sub("Threats"); bullets(analysis.swot.threats);
  }

  if (analysis.contentGap) {
    heading("Content Gap Analysis");
    sub("Gaps"); bullets(analysis.contentGap.gaps);
    sub("Recommendations"); bullets(analysis.contentGap.recommendations);
  }

  if (analysis.keywordGap) {
    heading("Keyword & Hashtag Gap");
    sub("Missing keywords"); para((analysis.keywordGap.missingKeywords || []).join(", "));
    sub("Suggested hashtags"); para((analysis.keywordGap.suggestedHashtags || []).join(" "));
    sub("Recommendations"); bullets(analysis.keywordGap.recommendations);
  }

  if (analysis.competitors) {
    heading("Competitor Analysis");
    autoTable(doc, {
      startY: y,
      head: [["Competitor", "Strength", "Weakness", "Tactic"]],
      body: analysis.competitors.competitors.map((c) => [c.name, c.strength, c.weakness, c.keyTactic || ""]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [20, 184, 166] },
      margin: { left, right: left },
    });
    y = (doc as any).lastAutoTable.finalY + 6;
    sub("How to outperform"); bullets(analysis.competitors.recommendations);
  }

  if (analysis.bioRecommendations) {
    heading("Bio Recommendations");
    if (analysis.bioRecommendations.currentBioCritique) para(analysis.bioRecommendations.currentBioCritique);
    analysis.bioRecommendations.variants?.forEach((v, i) => {
      sub(`Variant ${i + 1} (${v.characterCount} chars)`);
      para(v.bio);
      para(`CTA: ${v.cta} | Link: ${v.linkSuggestion}`);
      para(`Why: ${v.rationale}`);
    });
  }

  if (analysis.hashtagStrategy) {
    heading("Hashtag Strategy");
    (["mega", "macro", "micro", "branded"] as const).forEach((tier) => {
      const items = (analysis.hashtagStrategy as any)[tier];
      if (items?.length) {
        sub(tier.toUpperCase());
        para(items.map((i: any) => i.tag).join(" "));
      }
    });
    if (analysis.hashtagStrategy.usageTips?.length) {
      sub("Usage tips"); bullets(analysis.hashtagStrategy.usageTips);
    }
  }

  if (analysis.contentBuckets) {
    heading("Content Buckets");
    autoTable(doc, {
      startY: y,
      head: [["Bucket", "%", "Purpose", "Sample ideas"]],
      body: analysis.contentBuckets.buckets.map((b) => [b.name, `${b.allocation}`, b.purpose, (b.sampleIdeas || []).join("; ")]),
      styles: { fontSize: 9, cellWidth: "wrap" },
      headStyles: { fillColor: [20, 184, 166] },
      margin: { left, right: left },
    });
    y = (doc as any).lastAutoTable.finalY + 6;
  }

  if (analysis.growthStrategy) {
    heading("90-Day Growth Strategy");
    [analysis.growthStrategy.phase1, analysis.growthStrategy.phase2, analysis.growthStrategy.phase3].forEach((p) => {
      sub(p.title); bullets(p.actions);
    });
    if (analysis.growthStrategy.projectedGrowth) { sub("Projected growth"); para(analysis.growthStrategy.projectedGrowth); }
  }

  if (analysis.engagementOptimization) {
    heading("Engagement Optimization");
    sub("Current issues"); bullets(analysis.engagementOptimization.currentIssues);
    sub("Recommendations"); bullets(analysis.engagementOptimization.recommendations);
    sub("Best posting times"); para((analysis.engagementOptimization.bestPostingTimes || []).join(", "));
  }

  if (analysis.scopeOfWork) {
    heading("Scope of Work");
    autoTable(doc, {
      startY: y,
      head: [["Service", "Priority", "Description"]],
      body: analysis.scopeOfWork.services.map((s) => [s.service, s.priority, s.description]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [20, 184, 166] },
      margin: { left, right: left },
    });
    y = (doc as any).lastAutoTable.finalY + 4;
    para(`Timeline: ${analysis.scopeOfWork.estimatedTimeline}`);
  }

  if (analysis.storyIdeas) {
    heading("Story Ideas");
    analysis.storyIdeas.ideas?.forEach((s, i) => {
      sub(`${i + 1}. ${s.type} — ${s.hook}`);
      bullets(s.frames);
      para(`CTA: ${s.cta}`);
    });
  }

  if (analysis.pinterestIdeas) {
    heading("Pinterest Ideas");
    autoTable(doc, {
      startY: y,
      head: [["Title", "Type", "Keyword", "Board"]],
      body: analysis.pinterestIdeas.ideas.map((p) => [p.title, p.pinType, p.targetKeyword, p.board]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [20, 184, 166] },
      margin: { left, right: left },
    });
    y = (doc as any).lastAutoTable.finalY + 6;
  }

  if (analysis.contentCalendar) {
    heading("30-Day Content Calendar");
    autoTable(doc, {
      startY: y,
      head: [["Day", "Type", "Idea", "Hook", "Hashtags"]],
      body: analysis.contentCalendar.entries.map((e) => [
        String(e.day), e.type, e.idea, e.hook, (e.hashtags || []).slice(0, 5).join(" "),
      ]),
      styles: { fontSize: 8, cellWidth: "wrap" },
      headStyles: { fillColor: [20, 184, 166] },
      margin: { left, right: left },
    });
  }

  const safe = brandName.replace(/[^a-z0-9]+/gi, "_").toLowerCase();
  doc.save(`${safe}_instagram_strategy_report.pdf`);
}
