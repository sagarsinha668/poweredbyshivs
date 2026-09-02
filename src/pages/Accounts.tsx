import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ManagerLayout } from "@/components/manager/ManagerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import {
  listAccounts,
  disconnectAccount,
  getInstagramAuthUrl,
  completeInstagramConnect,
  isPublishingConfigured,
  syncInsights,
  IgAccount,
} from "@/lib/api/manager";
import { Instagram, Link2, RefreshCw, Trash2, Info } from "lucide-react";

const Accounts = () => {
  const [accounts, setAccounts] = useState<IgAccount[]>([]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const redirectUri = `${window.location.origin}/accounts`;

  const load = async () => setAccounts(await listAccounts());

  useEffect(() => {
    isPublishingConfigured().then(setConfigured).catch(() => setConfigured(false));
    load().catch(console.error);
  }, []);

  useEffect(() => {
    const code = params.get("code");
    if (!code) return;
    setBusy(true);
    completeInstagramConnect(code, redirectUri)
      .then((connected) => {
        toast({ title: "Instagram connected", description: `@${connected.join(", @")}` });
        load();
      })
      .catch((e) =>
        toast({ title: "Connection failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" }),
      )
      .finally(() => {
        setBusy(false);
        params.delete("code");
        setParams(params, { replace: true });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = async () => {
    setBusy(true);
    try {
      const url = await getInstagramAuthUrl(redirectUri);
      window.location.href = url;
    } catch (e) {
      toast({ title: "Cannot start connection", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    await disconnectAccount(id);
    toast({ title: "Account disconnected" });
    load();
  };

  const refresh = async (id: string) => {
    try {
      await syncInsights(id);
      toast({ title: "Account refreshed" });
      load();
    } catch (e) {
      toast({ title: "Refresh failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    }
  };

  return (
    <ManagerLayout
      title="Instagram accounts"
      description="Connect Business or Creator accounts to publish automatically."
      actions={
        <Button size="sm" onClick={connect} disabled={busy}>
          <Link2 className="h-4 w-4 mr-2" /> Connect Instagram
        </Button>
      }
    >
      {configured === false && (
        <Alert className="mb-6">
          <Info className="h-4 w-4" />
          <AlertTitle>Publishing credentials needed</AlertTitle>
          <AlertDescription className="space-y-2 text-sm">
            <p>
              Instagram auto-posting uses Meta's official Content Publishing API. To switch it on you need a Meta
              (Facebook) developer app with <strong>instagram_basic</strong>, <strong>instagram_content_publish</strong> and{" "}
              <strong>instagram_manage_insights</strong> permissions, and this redirect URL whitelisted:
            </p>
            <code className="block rounded bg-muted px-2 py-1 text-xs break-all">{redirectUri}</code>
            <p>Tell me when you have the App ID and App Secret and I'll store them securely to activate connecting.</p>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {accounts.length === 0 && (
          <Card className="md:col-span-2">
            <CardContent className="py-12 text-center space-y-3">
              <Instagram className="h-8 w-8 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No accounts yet. Each account must be a Business or Creator profile linked to a Facebook Page.
              </p>
            </CardContent>
          </Card>
        )}

        {accounts.map((a) => (
          <Card key={a.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
              <div className="flex items-center gap-3 min-w-0">
                {a.profile_picture_url ? (
                  <img src={a.profile_picture_url} alt={`@${a.username} profile picture`} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-muted grid place-items-center">
                    <Instagram className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0">
                  <CardTitle className="text-base truncate">@{a.username}</CardTitle>
                  <p className="text-xs text-muted-foreground truncate">{a.page_name ?? "Facebook Page"}</p>
                </div>
              </div>
              <Badge variant={a.status === "connected" ? "secondary" : "destructive"}>{a.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  ["Followers", a.followers_count],
                  ["Following", a.follows_count],
                  ["Posts", a.media_count],
                ].map(([label, val]) => (
                  <div key={label as string} className="rounded-md bg-muted/40 py-2">
                    <p className="text-sm font-semibold">{((val as number) ?? 0).toLocaleString()}</p>
                    <p className="text-[11px] text-muted-foreground">{label as string}</p>
                  </div>
                ))}
              </div>
              {a.token_expires_at && (
                <p className="text-xs text-muted-foreground">
                  Access expires {new Date(a.token_expires_at).toLocaleDateString()}
                </p>
              )}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => refresh(a.id)}>
                  <RefreshCw className="h-4 w-4 mr-2" /> Refresh
                </Button>
                <Button variant="ghost" size="sm" onClick={() => remove(a.id)}>
                  <Trash2 className="h-4 w-4 mr-2" /> Disconnect
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button variant="link" className="mt-6 px-0" onClick={() => navigate("/scheduler")}>
        Go to scheduler →
      </Button>
    </ManagerLayout>
  );
};

export default Accounts;
