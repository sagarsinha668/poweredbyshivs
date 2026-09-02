import { useEffect, useState } from "react";
import { ManagerLayout } from "@/components/manager/ManagerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { listClients, createClientRecord, deleteClientRecord, Client } from "@/lib/api/manager";
import { Plus, Trash2, Users } from "lucide-react";

const Clients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", instagram_handle: "", notes: "" });
  const { toast } = useToast();

  const load = async () => setClients(await listClients());
  useEffect(() => { load().catch(console.error); }, []);

  const save = async () => {
    if (!form.name.trim()) return;
    try {
      await createClientRecord({
        name: form.name.trim(),
        instagram_handle: form.instagram_handle.replace("@", "").trim() || undefined,
        notes: form.notes.trim() || undefined,
      });
      setForm({ name: "", instagram_handle: "", notes: "" });
      setOpen(false);
      toast({ title: "Client added" });
      load();
    } catch (e) {
      toast({ title: "Could not save", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    }
  };

  return (
    <ManagerLayout
      title="Clients"
      description="Group accounts, media and posts per client — the agency view."
      actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="h-4 w-4 mr-2" /> Add client</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New client</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cname">Client name</Label>
                <Input id="cname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Acme Coffee" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="chandle">Instagram handle</Label>
                <Input id="chandle" value={form.instagram_handle} onChange={(e) => setForm({ ...form, instagram_handle: e.target.value })} placeholder="acmecoffee" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnotes">Notes</Label>
                <Textarea id="cnotes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Retainer scope, tone of voice, approvals…" />
              </div>
              <Button onClick={save} className="w-full">Save client</Button>
            </div>
          </DialogContent>
        </Dialog>
      }
    >
      {clients.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <Users className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No clients yet. Add your first client to organise work.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => (
            <Card key={c.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                <div className="min-w-0">
                  <CardTitle className="text-base truncate">{c.name}</CardTitle>
                  {c.instagram_handle && <p className="text-xs text-muted-foreground">@{c.instagram_handle}</p>}
                </div>
                <Button variant="ghost" size="icon" onClick={async () => { await deleteClientRecord(c.id); load(); }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{c.notes || "No notes"}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </ManagerLayout>
  );
};

export default Clients;
