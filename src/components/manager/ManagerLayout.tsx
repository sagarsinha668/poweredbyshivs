import { ReactNode, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Instagram,
  Images,
  CalendarClock,
  BarChart3,
  Users,
  Sparkles,
  LogOut,
} from "lucide-react";

const nav = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/accounts", label: "Accounts", icon: Instagram },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/media", label: "Media", icon: Images },
  { to: "/scheduler", label: "Scheduler", icon: CalendarClock },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function ManagerLayout({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [email, setEmail] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
      setChecked(true);
      if (!data.session) navigate("/auth");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-border bg-card/40">
        <Link to="/" className="flex items-center gap-2 px-5 h-16 border-b border-border">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-semibold tracking-tight">Growth Studio</span>
        </Link>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              activeClassName="bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary"
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-border space-y-2">
          <p className="px-2 text-xs text-muted-foreground truncate">{email ?? ""}</p>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="border-b border-border px-5 md:px-8 py-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
          </div>
          <div className="flex items-center gap-2">{actions}</div>
        </header>
        <div className="md:hidden flex gap-1 overflow-x-auto border-b border-border px-3 py-2">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className="shrink-0 rounded-md px-3 py-1.5 text-xs text-muted-foreground"
              activeClassName="bg-primary/10 text-primary"
            >
              {n.label}
            </NavLink>
          ))}
        </div>
        <div className="p-5 md:p-8">{checked ? children : null}</div>
      </main>
    </div>
  );
}
