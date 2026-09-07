import { useEffect, useMemo, useState } from "react";
import { ManagerLayout } from "@/components/manager/ManagerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  listAccounts, listMedia, listPosts, createPost, updatePost, deletePost, publishNow, retryPost,
  signedMediaUrl, generatePostImage, setAutopilot, setAutopilotForAll, IgAccount, MediaAsset, ScheduledPost,
} from "@/lib/api/manager";
import { Switch } from "@/components/ui/switch";
import { Plus, Send, Trash2, RotateCcw, CalendarClock, ExternalLink, Loader2, Sparkles, Bot } from "lucide-react";

const statusTone: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  scheduled: "bg-primary/15 text-primary",
  publishing: "bg-accent/20 text-accent-foreground",
  published: "bg-emerald-500/15 text-emerald-400",
  failed: "bg-destructive/15 text-destructive",
};

const emptyForm = {
  title: "", caption: "", hashtags: "", post_type: "image",
  account_id: "", scheduled_at: "", media: [] as string[],
};

const Scheduler = () => {
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [accounts, setAccounts] = useState<IgAccount[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { toast } = useToast();

  const load = async () => {
    const [p, a, m] = await Promise.all([listPosts(), listAccounts(), listMedia()]);
    setPosts(p); setAccounts(a); setMedia(m);
    const entries = await Promise.all(m.map(async (x) => [x.storage_path, (await signedMediaUrl(x.storage_path)) ?? ""] as const));
    setThumbs(Object.fromEntries(entries));
  };

  useEffect(() => { load().catch(console.error); }, []);

  const visible = useMemo(
    () => (filter === "all" ? posts : posts.filter((p) => p.status === filter)),
    [posts, filter],
  );

  const toggleMedia = (path: string) =>
    setForm((f) => ({
      ...f,
      media: f.media.includes(path) ? f.media.filter((p) => p !== path) : [...f.media, path],
    }));

  const save = async () => {
    if (!form.caption.trim() && !form.title.trim()) {
      toast({ title: "Add a caption or title first", variant: "destructive" });
      return;
    }
    try {
      await createPost({
        title: form.title || null,
        caption: form.caption,
        hashtags: form.hashtags.split(/[\s,]+/).map((h) => h.replace("#", "")).filter(Boolean),
        post_type: form.post_type,
        account_id: form.account_id || null,
        media_paths: form.media,
        scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
        status: form.scheduled_at && form.account_id && form.media.length ? "scheduled" : "draft",
      });
      setForm(emptyForm);
      setOpen(false);
      toast({ title: "Post saved to queue" });
      load();
    } catch (e) {
      toast({ title: "Could not save", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    }
  };

  const schedule = async (p: ScheduledPost) => {
    if (!p.account_id || !p.scheduled_at || !(p.media_paths?.length)) {
      toast({ title: "Missing details", description: "Pick an account, media and a date before scheduling.", variant: "destructive" });
      return;
    }
    await updatePost(p.id, { status: "scheduled" });
    toast({ title: "Queued for auto-publish" });
    load();
  };

  const makeImage = async (p: ScheduledPost) => {
    setBusyId(p.id);
    try {
      await generatePostImage(p.id);
      toast({ title: "AI image created", description: "Attached to this post and saved in your media library." });
      load();
    } catch (e) {
      toast({ title: "Image generation failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const toggleAuto = async (p: ScheduledPost) => {
    await setAutopilot(p.id, !p.autopilot);
    load();
  };

  const autopilotAll = async () => {
    const ids = posts.filter((p) => p.status === "draft" && !p.autopilot).map((p) => p.id);
    if (ids.length === 0) {
      toast({ title: "Every draft is already on autopilot" });
      return;
    }
    await setAutopilotForAll(ids, true);
    toast({ title: `${ids.length} drafts on autopilot`, description: "They post themselves at their slot, with an AI image if none is attached." });
    load();
  };

  const publish = async (p: ScheduledPost) => {
    setBusyId(p.id);
    try {
      await publishNow(p.id);
      toast({ title: "Published to Instagram" });
      load();
    } catch (e) {
      toast({ title: "Publish failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
      load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <ManagerLayout
      title="Scheduler & queue"
      description="Every post publishes itself within 5 minutes of its slot. Autopilot posts even create their own AI image if you forget."
      actions={
        <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={autopilotAll}>
          <Bot className="h-4 w-4 mr-2" /> Autopilot all drafts
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2" /> New post</Button></DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Schedule a post</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Account</Label>
                  <Select value={form.account_id} onValueChange={(v) => setForm({ ...form, account_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                    <SelectContent>
                      {accounts.map((a) => <SelectItem key={a.id} value={a.id}>@{a.username}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Format</Label>
                  <Select value={form.post_type} onValueChange={(v) => setForm({ ...form, post_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Single image</SelectItem>
                      <SelectItem value="carousel">Carousel</SelectItem>
                      <SelectItem value="reel">Reel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ptitle">Internal title</Label>
                <Input id="ptitle" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Day 4: Founder story reel" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pcap">Caption</Label>
                <Textarea id="pcap" rows={5} value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ptags">Hashtags</Label>
                <Input id="ptags" value={form.hashtags} onChange={(e) => setForm({ ...form, hashtags: e.target.value })} placeholder="#coffee #smallbatch" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pdate">Publish at</Label>
                <Input id="pdate" type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Media {form.media.length > 0 && `(${form.media.length} selected)`}</Label>
                {media.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Upload media in the library first.</p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                    {media.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMedia(m.storage_path)}
                        className={`aspect-square rounded-md overflow-hidden border-2 transition-colors ${
                          form.media.includes(m.storage_path) ? "border-primary" : "border-transparent"
                        }`}
                      >
                        {m.media_type === "video" ? (
                          <video src={thumbs[m.storage_path]} className="h-full w-full object-cover" muted />
                        ) : (
                          <img src={thumbs[m.storage_path]} alt="Media option" className="h-full w-full object-cover" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Button onClick={save} className="w-full">Save to queue</Button>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      }
    >
      <Tabs value={filter} onValueChange={setFilter} className="mb-6">
        <TabsList>
          {["all", "draft", "scheduled", "published", "failed"].map((s) => (
            <TabsTrigger key={s} value={s} className="capitalize">{s}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <CalendarClock className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No posts here. Run a brand analysis and use "Send to queue" on the 30-day calendar to fill this instantly.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((p) => {
            const account = accounts.find((a) => a.id === p.account_id);
            return (
              <Card key={p.id}>
                <CardHeader className="pb-2 flex flex-row items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="text-base truncate">{p.title || p.caption.slice(0, 70) || "Untitled post"}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      {p.scheduled_at ? new Date(p.scheduled_at).toLocaleString() : "No date"} · {p.post_type}
                      {account ? ` · @${account.username}` : " · no account"}
                    </p>
                  </div>
                  <Badge variant="secondary" className={statusTone[p.status] ?? ""}>{p.status}</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-3">{p.caption}</p>
                  {p.hashtags && p.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {p.hashtags.slice(0, 10).map((h) => (
                        <Badge key={h} variant="outline" className="text-[10px]">#{h}</Badge>
                      ))}
                    </div>
                  )}
                  {p.error_message && <p className="text-xs text-destructive">{p.error_message}</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    {p.status !== "published" && (
                      <label className="flex items-center gap-2 text-xs text-muted-foreground mr-1">
                        <Switch checked={p.autopilot} onCheckedChange={() => toggleAuto(p)} />
                        Autopilot
                      </label>
                    )}
                    {p.status !== "published" && p.post_type !== "reel" && (
                      <Button size="sm" variant="outline" onClick={() => makeImage(p)} disabled={busyId === p.id}>
                        {busyId === p.id ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                        AI image
                      </Button>
                    )}
                    {p.status === "draft" && (
                      <Button size="sm" variant="outline" onClick={() => schedule(p)}>
                        <CalendarClock className="h-4 w-4 mr-2" /> Queue
                      </Button>
                    )}
                    {p.status !== "published" && (
                      <Button size="sm" onClick={() => publish(p)} disabled={busyId === p.id}>
                        {busyId === p.id ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                        Publish now
                      </Button>
                    )}
                    {p.status === "failed" && (
                      <Button size="sm" variant="outline" onClick={async () => { await retryPost(p.id); load(); }}>
                        <RotateCcw className="h-4 w-4 mr-2" /> Retry
                      </Button>
                    )}
                    {p.permalink && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={p.permalink} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4 mr-2" /> View</a>
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={async () => { await deletePost(p.id); load(); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </ManagerLayout>
  );
};

export default Scheduler;
