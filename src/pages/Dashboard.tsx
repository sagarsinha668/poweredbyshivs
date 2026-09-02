import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ManagerLayout } from "@/components/manager/ManagerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { listAccounts, listPosts, syncInsights, IgAccount, ScheduledPost } from "@/lib/api/manager";
import { CalendarClock, CheckCircle2, AlertTriangle, Users, RefreshCw, Instagram } from "lucide-react";

const statusTone: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  scheduled: "bg-primary/15 text-primary",
  publishing: "bg-accent/20 text-accent-foreground",
  published: "bg-emerald-500/15 text-emerald-400",
  failed: "bg-destructive/15 text-destructive",
};

const Dashboard = () => {
  const [accounts, setAccounts] = useState<IgAccount[]>([]);
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [syncing, setSyncing] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    try {
      const [a, p] = await Promise.all([listAccounts(), listPosts()]);
      setAccounts(a);
      setPosts(p);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { load(); }, []);

  const sync = async () => {
    setSyncing(true);
    try {
      const synced = await syncInsights();
      toast({ title: "Insights refreshed", description: synced.length ? `Synced @${synced.join(", @")}` : "Nothing to sync" });
      load();
    } catch (e) {
      toast({ title: "Sync failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setSyncing(false);
    }
  };

  const followers = accounts.reduce((s, a) => s + (a.followers_count ?? 0), 0);
  const upcoming = posts.filter((p) => p.status === "scheduled" || p.status === "draft").slice(0, 6);
  const published = posts.filter((p) => p.status === "published").length;
  const failed = posts.filter((p) => p.status === "failed");

  const kpis = [
    { label: "Connected accounts", value: accounts.length, icon: Instagram },
    { label: "Total followers", value: followers.toLocaleString(), icon: Users },
    { label: "In queue", value: posts.filter((p) => p.status === "scheduled").length, icon: CalendarClock },
    { label: "Published", value: published, icon: CheckCircle2 },
  ];

  return (
    <ManagerLayout
      title="Overview"
      description="Your Instagram management command center."
      actions={
        <>
          <Button variant="outline" size="sm" onClick={sync} disabled={syncing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} /> Refresh insights
          </Button>
          <Button size="sm" asChild><Link to="/scheduler">New post</Link></Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{k.label}</p>
                <k.icon className="h-4 w-4 text-primary" />
              </div>
              <p className="text-3xl font-semibold mt-2">{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {failed.length > 0 && (
        <Card className="mt-6 border-destructive/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" /> {failed.length} post(s) failed to publish
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {failed.slice(0, 3).map((p) => (
              <p key={p.id} className="text-muted-foreground">
                <span className="text-foreground">{p.title ?? "Untitled"}</span> — {p.error_message}
              </p>
            ))}
            <Button variant="outline" size="sm" asChild><Link to="/scheduler">Fix in scheduler</Link></Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2 mt-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Upcoming posts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {upcoming.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nothing queued yet. Run a brand analysis and send its 30-day calendar to the queue.
              </p>
            )}
            {upcoming.map((p) => (
              <div key={p.id} className="flex items-start justify-between gap-3 border-b border-border pb-2 last:border-0">
                <div className="min-w-0">
                  <p className="text-sm truncate">{p.title || p.caption.slice(0, 60) || "Untitled"}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.scheduled_at ? new Date(p.scheduled_at).toLocaleString() : "No date set"} · {p.post_type}
                  </p>
                </div>
                <Badge className={statusTone[p.status] ?? ""} variant="secondary">{p.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Accounts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {accounts.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">No Instagram account connected yet.</p>
                <Button size="sm" asChild><Link to="/accounts">Connect Instagram</Link></Button>
              </div>
            )}
            {accounts.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm">@{a.username}</p>
                  <p className="text-xs text-muted-foreground">
                    {(a.followers_count ?? 0).toLocaleString()} followers · {a.media_count ?? 0} posts
                  </p>
                </div>
                <Badge variant={a.status === "connected" ? "secondary" : "destructive"}>{a.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ManagerLayout>
  );
};

export default Dashboard;
