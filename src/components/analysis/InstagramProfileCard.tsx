import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Instagram, Users, Heart, ImageIcon, CheckCircle, TrendingUp } from "lucide-react";
import { InstagramData } from "@/lib/api/analyze";

interface InstagramProfileCardProps {
  data: InstagramData;
  delay?: number;
}

function formatNumber(num: number | undefined): string {
  if (!num) return "—";
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toLocaleString();
}

export function InstagramProfileCard({ data, delay = 0 }: InstagramProfileCardProps) {
  return (
    <Card 
      className="bg-gradient-to-br from-card to-secondary/20 border-border/50 shadow-card opacity-0 animate-fade-in lg:col-span-2"
      style={{ animationDelay: `${delay}ms` }}
    >
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-3 text-lg">
          <span className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-pink-400">
            <Instagram className="h-5 w-5" />
          </span>
          Live Instagram Data
          <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20 text-xs">
            Real-time
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Username */}
          <div className="col-span-2 p-4 rounded-lg bg-secondary/30 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Instagram className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Username</span>
              {data.isVerified && (
                <CheckCircle className="h-4 w-4 text-blue-400" />
              )}
            </div>
            <p className="text-lg font-bold">@{data.username}</p>
            {data.fullName && (
              <p className="text-sm text-muted-foreground">{data.fullName}</p>
            )}
          </div>

          {/* Followers */}
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Followers</span>
            </div>
            <p className="text-2xl font-bold text-primary">{formatNumber(data.followerCount)}</p>
          </div>

          {/* Following */}
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Following</span>
            </div>
            <p className="text-2xl font-bold">{formatNumber(data.followingCount)}</p>
          </div>

          {/* Posts */}
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Posts</span>
            </div>
            <p className="text-2xl font-bold">{formatNumber(data.postCount)}</p>
          </div>

          {/* Engagement Rate */}
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Eng. Rate</span>
            </div>
            <p className="text-2xl font-bold text-accent">
              {data.engagementRate ? `${data.engagementRate.toFixed(1)}%` : "—"}
            </p>
          </div>
        </div>

        {/* Bio */}
        {data.bio && (
          <div className="mt-4 p-4 rounded-lg bg-secondary/20 border border-border/30">
            <p className="text-xs text-muted-foreground mb-1">Bio</p>
            <p className="text-sm">{data.bio}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
