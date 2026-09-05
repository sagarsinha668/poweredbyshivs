import { ContentCalendarEntry } from "@/lib/api/analyze";
import { AnalysisCard } from "./AnalysisCard";
import { Calendar, Image, Layers, Video, Copy, Hash, Lightbulb, MessageSquare, Download, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { SendCalendarToQueue } from "@/components/manager/SendCalendarToQueue";

interface ContentCalendarCardProps {
  data: {
    title: string;
    entries: ContentCalendarEntry[];
  };
  delay?: number;
  analysisId?: string | null;
}

const typeConfig = {
  static: {
    icon: Image,
    color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    label: "Static",
  },
  carousel: {
    icon: Layers,
    color: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    label: "Carousel",
  },
  reel: {
    icon: Video,
    color: "bg-pink-500/20 text-pink-400 border-pink-500/30",
    label: "Reel",
  },
};

function CalendarEntry({ entry }: { entry: ContentCalendarEntry }) {
  const config = typeConfig[entry.type];
  const TypeIcon = config.icon;
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="p-4 rounded-lg bg-secondary/30 border border-border/50 hover:border-primary/30 transition-all cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
            {entry.day}
          </div>
          <Badge variant="outline" className={config.color}>
            <TypeIcon className="h-3 w-3 mr-1" />
            {config.label}
          </Badge>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <Lightbulb className="h-4 w-4 text-yellow-400 mt-0.5 shrink-0" />
          <p className="text-sm font-medium">{entry.idea}</p>
        </div>

        <div className="flex items-start gap-2">
          <MessageSquare className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-muted-foreground italic">"{entry.hook}"</p>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-border/50 space-y-3">
            {entry.imageCopy && (
              <div className="flex items-start gap-2">
                <Copy className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Image Copy</p>
                  <p className="text-sm">{entry.imageCopy}</p>
                </div>
              </div>
            )}

            {entry.reelCopy && (
              <div className="flex items-start gap-2">
                <Video className="h-4 w-4 text-pink-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Reel Script</p>
                  <p className="text-sm">{entry.reelCopy}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2">
              <MessageSquare className="h-4 w-4 text-green-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Caption</p>
                <p className="text-sm">{entry.caption}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Hash className="h-4 w-4 text-accent mt-0.5 shrink-0" />
              <div className="flex flex-wrap gap-1">
                {entry.hashtags.map((tag, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {tag.startsWith("#") ? tag : `#${tag}`}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        {!expanded && (
          <p className="text-xs text-muted-foreground mt-2">Click to expand details</p>
        )}
      </div>
    </div>
  );
}

export function ContentCalendarCard({ data, delay = 0, analysisId }: ContentCalendarCardProps) {
  const { toast } = useToast();
  const staticPosts = data.entries.filter((e) => e.type === "static");
  const carousels = data.entries.filter((e) => e.type === "carousel");
  const reels = data.entries.filter((e) => e.type === "reel");

  const exportToCSV = () => {
    const headers = ["Day", "Type", "Idea", "Hook", "Image Copy", "Reel Copy", "Caption", "Hashtags"];
    const rows = data.entries
      .sort((a, b) => a.day - b.day)
      .map((entry) => [
        entry.day.toString(),
        entry.type,
        `"${entry.idea.replace(/"/g, '""')}"`,
        `"${entry.hook.replace(/"/g, '""')}"`,
        `"${(entry.imageCopy || "").replace(/"/g, '""')}"`,
        `"${(entry.reelCopy || "").replace(/"/g, '""')}"`,
        `"${entry.caption.replace(/"/g, '""')}"`,
        `"${entry.hashtags.join(" ")}"`,
      ]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "content-calendar.csv";
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "CSV Exported",
      description: "Content calendar has been downloaded as CSV.",
    });
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text("30-Day Content Calendar", 14, 22);
    
    // Summary
    doc.setFontSize(10);
    doc.text(`Static: ${staticPosts.length} | Carousels: ${carousels.length} | Reels: ${reels.length}`, 14, 30);

    // Table data
    const tableData = data.entries
      .sort((a, b) => a.day - b.day)
      .map((entry) => [
        entry.day.toString(),
        entry.type.charAt(0).toUpperCase() + entry.type.slice(1),
        entry.idea.substring(0, 40) + (entry.idea.length > 40 ? "..." : ""),
        entry.hook.substring(0, 30) + (entry.hook.length > 30 ? "..." : ""),
        entry.hashtags.slice(0, 3).join(" "),
      ]);

    autoTable(doc, {
      head: [["Day", "Type", "Idea", "Hook", "Hashtags"]],
      body: tableData,
      startY: 35,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [20, 184, 166] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
    });

    // Detailed entries on new pages
    let yPos = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 35;
    
    data.entries.sort((a, b) => a.day - b.day).forEach((entry, index) => {
      if (yPos > 250 || index === 0) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`Day ${entry.day} - ${entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}`, 14, yPos);
      yPos += 7;

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      
      doc.text(`Idea: ${entry.idea}`, 14, yPos, { maxWidth: 180 });
      yPos += doc.getTextDimensions(entry.idea, { maxWidth: 180 }).h + 4;
      
      doc.text(`Hook: "${entry.hook}"`, 14, yPos, { maxWidth: 180 });
      yPos += doc.getTextDimensions(entry.hook, { maxWidth: 180 }).h + 4;

      if (entry.imageCopy) {
        doc.text(`Image Copy: ${entry.imageCopy}`, 14, yPos, { maxWidth: 180 });
        yPos += doc.getTextDimensions(entry.imageCopy, { maxWidth: 180 }).h + 4;
      }

      if (entry.reelCopy) {
        doc.text(`Reel Script: ${entry.reelCopy}`, 14, yPos, { maxWidth: 180 });
        yPos += doc.getTextDimensions(entry.reelCopy, { maxWidth: 180 }).h + 4;
      }

      doc.text(`Caption: ${entry.caption}`, 14, yPos, { maxWidth: 180 });
      yPos += doc.getTextDimensions(entry.caption, { maxWidth: 180 }).h + 4;

      doc.text(`Hashtags: ${entry.hashtags.join(" ")}`, 14, yPos, { maxWidth: 180 });
      yPos += 15;
    });

    doc.save("content-calendar.pdf");

    toast({
      title: "PDF Exported",
      description: "Content calendar has been downloaded as PDF.",
    });
  };

  return (
    <AnalysisCard
      title={data.title}
      icon={<Calendar className="h-5 w-5" />}
      delay={delay}
      className="lg:col-span-2"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
              <Image className="h-3 w-3 mr-1" />
              {staticPosts.length} Static
            </Badge>
            <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/20">
              <Layers className="h-3 w-3 mr-1" />
              {carousels.length} Carousels
            </Badge>
            <Badge variant="outline" className="bg-pink-500/10 text-pink-400 border-pink-500/20">
              <Video className="h-3 w-3 mr-1" />
              {reels.length} Reels
            </Badge>
          </div>
          <div className="flex gap-2">
            <SendCalendarToQueue entries={data.entries} analysisId={analysisId} />
            <Button variant="outline" size="sm" onClick={exportToCSV} className="gap-1">
              <Download className="h-4 w-4" />
              CSV
            </Button>
            <Button variant="outline" size="sm" onClick={exportToPDF} className="gap-1">
              <FileText className="h-4 w-4" />
              PDF
            </Button>
          </div>
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="all">All ({data.entries.length})</TabsTrigger>
            <TabsTrigger value="static">Static</TabsTrigger>
            <TabsTrigger value="carousel">Carousel</TabsTrigger>
            <TabsTrigger value="reel">Reels</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[500px] pr-4">
            <TabsContent value="all" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.entries
                  .sort((a, b) => a.day - b.day)
                  .map((entry, i) => (
                    <CalendarEntry key={i} entry={entry} />
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="static" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {staticPosts.map((entry, i) => (
                  <CalendarEntry key={i} entry={entry} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="carousel" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {carousels.map((entry, i) => (
                  <CalendarEntry key={i} entry={entry} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="reel" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {reels.map((entry, i) => (
                  <CalendarEntry key={i} entry={entry} />
                ))}
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </div>
    </AnalysisCard>
  );
}
