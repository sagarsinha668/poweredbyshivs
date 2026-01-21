import { ContentCalendarEntry } from "@/lib/api/analyze";
import { AnalysisCard } from "./AnalysisCard";
import { Calendar, Image, Layers, Video, Copy, Hash, Lightbulb, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

interface ContentCalendarCardProps {
  data: {
    title: string;
    entries: ContentCalendarEntry[];
  };
  delay?: number;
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

export function ContentCalendarCard({ data, delay = 0 }: ContentCalendarCardProps) {
  const staticPosts = data.entries.filter((e) => e.type === "static");
  const carousels = data.entries.filter((e) => e.type === "carousel");
  const reels = data.entries.filter((e) => e.type === "reel");

  return (
    <AnalysisCard
      title={data.title}
      icon={<Calendar className="h-5 w-5" />}
      delay={delay}
      className="lg:col-span-2"
    >
      <div className="space-y-4">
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
