import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  ChevronRight,
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { useAuthContext } from "../auth/AuthGuard";

export type Page =
  | "dashboard"
  | "books"
  | "members"
  | "issues"
  | "returns"
  | "reservations"
  | "fines"
  | "history";

const NAV_ITEMS: { page: Page; label: string; icon: React.ElementType }[] = [
  { page: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { page: "books", label: "Books", icon: BookOpen },
  { page: "members", label: "Members", icon: Users },
  { page: "issues", label: "Issues", icon: ClipboardList },
  { page: "returns", label: "Returns", icon: RotateCcw },
  { page: "reservations", label: "Reservations", icon: BookMarked },
  { page: "fines", label: "Fines", icon: AlertCircle },
  { page: "history", label: "History", icon: History },
];

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  books: "Book Catalog",
  members: "Members",
  issues: "Book Issues",
  returns: "Returns & Fines",
  reservations: "Reservations",
  fines: "Fine Management",
  history: "Borrowing History",
};

interface Props {
  children: ReactNode;
  activePage: Page;
  onNavigate: (page: Page) => void;
}

export function AppLayout({ children, activePage, onNavigate }: Props) {
  const { profile, logout } = useAuthContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-sidebar-border flex items-center gap-3">
        <img
          src="/assets/generated/ink-imagination-logo-transparent.dim_400x400.png"
          alt="Logo"
          className="h-10 w-10 object-contain flex-shrink-0"
        />
        <div>
          <p className="font-serif text-sm font-bold text-sidebar-foreground leading-tight">
            Reader&apos;s Society
          </p>
          <p className="text-xs text-primary leading-tight">Library System</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ page, label, icon: Icon }) => {
          const active = activePage === page;
          return (
            <button
              type="button"
              key={page}
              onClick={() => {
                onNavigate(page);
                setMobileOpen(false);
              }}
              data-ocid={`nav.${page}.link`}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                active
                  ? "bg-primary text-primary-foreground shadow-gold"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span>{label}</span>
              {active && <ChevronRight className="h-3 w-3 ml-auto" />}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
            <span className="text-xs font-bold text-secondary-foreground">
              {profile?.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {profile?.name}
            </p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          className="w-full justify-start text-muted-foreground hover:text-foreground"
          data-ocid="nav.logout.button"
        >
          <LogOut className="h-4 w-4 mr-2" /> Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-60 bg-sidebar border-r border-sidebar-border z-50 flex flex-col lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            data-ocid="nav.menu.button"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
          <h1 className="font-serif text-xl font-bold flex-1">
            {PAGE_TITLES[activePage]}
          </h1>
          <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Hello,{" "}
              <strong className="text-foreground">{profile?.name}</strong>
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
