import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnalysisCard } from "./AnalysisCard";
import { BrandAnalysis } from "@/lib/api/analyze";
import { MessageSquare, Send, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface Props {
  analysis: BrandAnalysis;
  brandName: string;
  analysisId?: string | null;
  isAuthed: boolean;
}

type Msg = { role: "user" | "assistant"; content: string };

export function AnalysisChat({ analysis, brandName, analysisId, isAuthed }: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, sending]);

  useEffect(() => {
    if (!analysisId || !isAuthed) return;
    supabase
      .from("chat_messages")
      .select("role, content")
      .eq("analysis_id", analysisId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data) setMessages(data.filter((m) => m.role === "user" || m.role === "assistant") as Msg[]);
      });
  }, [analysisId, isAuthed]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke<{ reply?: string; error?: string }>(
        "chat-with-analysis",
        { body: { messages: next, analysis, brandName } }
      );
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      const reply = data?.reply || "(no response)";
      const updated: Msg[] = [...next, { role: "assistant", content: reply }];
      setMessages(updated);

      if (analysisId && isAuthed) {
        const { data: u } = await supabase.auth.getUser();
        if (u.user) {
          await supabase.from("chat_messages").insert([
            { analysis_id: analysisId, user_id: u.user.id, role: "user", content: text },
            { analysis_id: analysisId, user_id: u.user.id, role: "assistant", content: reply },
          ]);
        }
      }
    } catch (e) {
      toast({ title: "Chat error", description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
      setMessages(messages);
    } finally {
      setSending(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  if (!isAuthed) {
    return (
      <AnalysisCard title="Continue the Conversation" icon={<MessageSquare className="h-5 w-5" />} className="lg:col-span-2" delay={1000}>
        <div className="text-center py-6 space-y-3">
          <p className="text-muted-foreground">Sign in to chat with your senior marketing strategist about this analysis, save reports, and revisit them anytime.</p>
          <Link to="/auth">
            <Button variant="hero" size="lg" className="gap-2"><LogIn className="h-4 w-4" /> Sign in to continue</Button>
          </Link>
        </div>
      </AnalysisCard>
    );
  }

  return (
    <AnalysisCard title="Continue the Conversation" icon={<MessageSquare className="h-5 w-5" />} className="lg:col-span-2" delay={1000}>
      <div className="space-y-3">
        <div className="h-80 overflow-y-auto rounded-lg border border-border/40 bg-background/40 p-3 space-y-3">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Ask follow-ups like "build a launch plan for Q1", "rewrite caption for day 5", or "deep-dive competitor 2"
            </p>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                m.role === "user" ? "bg-primary text-primary-foreground" : "bg-card border border-border/50"
              }`}>{m.content}</div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="bg-card border border-border/50 rounded-lg px-3 py-2 text-sm text-muted-foreground">Thinking…</div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <Input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask your strategist…" disabled={sending} />
          <Button type="submit" disabled={sending || !input.trim()} className="gap-1"><Send className="h-4 w-4" /></Button>
        </form>
      </div>
    </AnalysisCard>
  );
}
