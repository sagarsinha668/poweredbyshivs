import { useEffect, useRef, useState } from "react";
import { ManagerLayout } from "@/components/manager/ManagerLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { listMedia, uploadMedia, deleteMedia, signedMediaUrl, MediaAsset } from "@/lib/api/manager";
import { Upload, Trash2, Images, Loader2 } from "lucide-react";

const MediaLibrary = () => {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const load = async () => {
    const list = await listMedia();
    setAssets(list);
    const entries = await Promise.all(
      list.map(async (a) => [a.id, (await signedMediaUrl(a.storage_path)) ?? ""] as const),
    );
    setUrls(Object.fromEntries(entries));
  };

  useEffect(() => { load().catch(console.error); }, []);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) await uploadMedia(file);
      toast({ title: `Uploaded ${files.length} file(s)` });
      await load();
    } catch (e) {
      toast({ title: "Upload failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <ManagerLayout
      title="Media library"
      description="Upload images and reels once, then schedule them to any account."
      actions={
        <>
          <input ref={inputRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
          <Button size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
            Upload media
          </Button>
        </>
      }
    >
      {assets.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <Images className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Nothing here yet. Instagram needs a public-ready image or video for every post — upload them here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
          {assets.map((a) => (
            <Card key={a.id} className="overflow-hidden group">
              <div className="aspect-square bg-muted relative">
                {a.media_type === "video" ? (
                  <video src={urls[a.id]} className="h-full w-full object-cover" muted playsInline />
                ) : (
                  <img src={urls[a.id]} alt={a.prompt ?? "Media asset"} loading="lazy" className="h-full w-full object-cover" />
                )}
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={async () => { await deleteMedia(a); load(); }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardContent className="p-2 flex items-center justify-between gap-2">
                <Badge variant="secondary" className="text-[10px]">{a.media_type}</Badge>
                <span className="text-[10px] text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </ManagerLayout>
  );
};

export default MediaLibrary;
