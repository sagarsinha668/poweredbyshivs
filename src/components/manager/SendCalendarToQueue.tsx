import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { listAccounts, sendCalendarToQueue, CalendarEntryLike, IgAccount } from "@/lib/api/manager";
import { Switch } from "@/components/ui/switch";
import { CalendarPlus, Loader2 } from "lucide-react";

export function SendCalendarToQueue({
  entries,
  analysisId,
}: {
  entries: CalendarEntryLike[];
  analysisId?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<IgAccount[]>([]);
  const [accountId, setAccountId] = useState("");
  const [startDate, setStartDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [hour, setHour] = useState("11");
  const [autopilot, setAutopilot] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    listAccounts().then(setAccounts).catch(() => setAccounts([]));
  }, [open]);

  const openQueue = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      toast({ title: "Sign in first", description: "Create a free account to save and schedule this plan." });
      navigate("/auth");
      return;
    }
    setOpen(true);
  };

  const send = async () => {
    setSaving(true);
    try {
      const count = await sendCalendarToQueue(entries, {
        accountId: accountId || null,
        analysisId: analysisId ?? null,
        startDate: new Date(`${startDate}T00:00:00`),
        hour: Number(hour),
        autopilot,
      });
      setOpen(false);
      toast({ title: `${count} posts added as drafts`, description: "Attach media in the scheduler, then queue them." });
      navigate("/scheduler");
    } catch (e) {
      toast({ title: "Could not add posts", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm" className="gap-1" onClick={(e) => { e.preventDefault(); openQueue(); }}>
          <CalendarPlus className="h-4 w-4" /> Send to queue
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Schedule this 30-day plan</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Instagram account (optional)</Label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger><SelectValue placeholder={accounts.length ? "Select account" : "No accounts connected"} /></SelectTrigger>
              <SelectContent>
                {accounts.map((a) => <SelectItem key={a.id} value={a.id}>@{a.username}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startd">Day 1 date</Label>
              <Input id="startd" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hourf">Posting hour</Label>
              <Input id="hourf" type="number" min={0} max={23} value={hour} onChange={(e) => setHour(e.target.value)} />
            </div>
          </div>
          <label className="flex items-start gap-3 rounded-md border p-3">
            <Switch checked={autopilot} onCheckedChange={setAutopilot} />
            <span className="text-xs text-muted-foreground">
              <span className="block text-sm font-medium text-foreground">Full autopilot</span>
              Each idea posts itself at its slot. If you haven't attached a visual, AI creates one from the idea and hook first —
              so nothing is ever missed.
            </span>
          </label>
          <Button className="w-full" onClick={send} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Add {entries.length} posts
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
