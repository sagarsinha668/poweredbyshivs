import { useEffect, useState } from "react";
import { ManagerLayout } from "@/components/manager/ManagerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { listAccounts, listSnapshots, listPostMetrics, listPosts, syncInsights, IgAccount, ScheduledPost } from "@/lib/api/manager";
import { RefreshCw, TrendingUp } from "lucide-react";

interface Snapshot { captured_at: string; followers_count: number | null; account_id: string | null }
interface Metric { post_id: string | null; likes: number | null; comments: number | null; reach: number | null; engagement_rate: number | null }

const Analytics = () => {
  const [accounts, setAccounts] = useState<IgAccount[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [syncing, setSyncing] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    const [a, s, m, p] = await Promise.all([listAccounts(), listSnapshots(), listPostMetrics(), listPosts()]);
    setAccounts(a);
    setSnapshots(s as unknown as Snapshot[]);
    setMetrics(m as unknown as Metric[]);
    setPosts(p);
  };

  useEffect(() => { load().catch(console.error); }, []);

  const sync = async () => {
    setSyncing(true);
    try {
      await syncInsights();
      toast({ title: "Insights refreshed" });
      await load();
    } catch (e) {
      toast({ title: "Sync failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setSyncing(false);
    }
  };

  const growth = snapshots.map((s) => ({
    date: new Date(s.captured_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    followers: s.followers_count ?? 0,
  }));

  const topPosts = metrics
    .map((m) => {
      const post = posts.find((p) => p.id === m.post_id);
      return {
        name: (post?.title ?? "Post").slice(0, 22),
        engagement: (m.likes ?? 0) + (m.comments ?? 0),
        reach: m.reach ?? 0,
        rate: m.engagement_rate ?? 0,
      };
    })
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, 8);

  const avgRate = metrics.length
    ? (metrics.reduce((s, m) => s + Number(m.engagement_rate ?? 0), 0) / metrics.length).toFixed(2)
    : "—";

  return (
    <ManagerLayout
      title="Analytics"
      description="Follower growth and post performance across every connected account."
      actions={
        <Button size="sm" variant="outline" onClick={sync} disabled={syncing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} /> Sync now
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total followers</p>
            <p className="text-3xl font-semibold mt-2">
              {accounts.reduce((s, a) => s + (a.followers_count ?? 0), 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Avg engagement rate</p>
            <p className="text-3xl font-semibold mt-2">{avgRate}{avgRate !== "—" && "%"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Posts measured</p>
            <p className="text-3xl font-semibold mt-2">{metrics.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Follower growth</CardTitle></CardHeader>
        <CardContent className="h-72">
          {growth.length < 2 ? (
            <div className="h-full grid place-items-center text-center">
              <div className="space-y-2">
                <TrendingUp className="h-8 w-8 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Growth appears once insights have been synced on at least two days.
                </p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Line type="monotone" dataKey="followers" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Top performing posts</CardTitle></CardHeader>
        <CardContent className="h-72">
          {topPosts.length === 0 ? (
            <div className="h-full grid place-items-center">
              <p className="text-sm text-muted-foreground text-center">
                Publish posts through the scheduler, then sync to see performance here.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topPosts}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Bar dataKey="engagement" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2 mt-6">
        {accounts.map((a) => (
          <Badge key={a.id} variant="outline">@{a.username}</Badge>
        ))}
      </div>
    </ManagerLayout>
  );
};

export default Analytics;
