import { useEffect, useState } from "react";
import { Outlet, NavLink, useNavigate, Link } from "react-router-dom";
import { clearAdminSession, getAdminSession } from "@/lib/admin-client";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, BookOpen, Settings, LogOut, Menu, X, Sparkles, BookOpenCheck, UserRound, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { SEO } from "@/components/SEO";
import { DarkModeToggle } from "@/components/DarkModeToggle";

const nav = [
  { to: "/forrealbro/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/forrealbro/courses", label: "Courses", icon: BookOpen },
  { to: "/forrealbro/prompt", label: "Prompt generator", icon: Sparkles },
  { to: "/forrealbro/ai-spec", label: "AI quiz kit", icon: BookOpenCheck },
  { to: "/forrealbro/about", label: "About page", icon: UserRound },
  { to: "/forrealbro/android-app", label: "Android app", icon: Smartphone },
  { to: "/forrealbro/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const session = getAdminSession();

  useEffect(() => {
    if (!session) navigate("/forrealbro", { replace: true });
  }, [session, navigate]);

  if (!session) return null;

  const logout = () => {
    clearAdminSession();
    navigate("/forrealbro", { replace: true });
  };

  return (
    <>
      <SEO title="Admin" description="JsonQuizzz administrator console" noIndex />
      <div className="min-h-screen flex bg-muted/30">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 w-64 bg-background border-r transform transition-transform md:relative md:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="h-14 px-4 flex items-center justify-between border-b">
            <Link to="/forrealbro/dashboard" className="font-semibold">
              JsonQuizzz Admin
            </Link>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <nav className="p-3 space-y-1">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  )
                }
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="absolute bottom-0 left-0 right-0 p-3 border-t">
            <Button variant="outline" size="sm" className="w-full" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" /> Sign out
            </Button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b bg-background flex items-center px-3 sm:px-4 gap-2 sticky top-0 z-30">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)}>
              <Menu className="h-4 w-4" />
            </Button>
            <div className="flex-1 text-sm text-muted-foreground truncate">
              Signed in as <span className="text-foreground font-medium">{session.username}</span>
            </div>
            <DarkModeToggle />
          </header>
          <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}
