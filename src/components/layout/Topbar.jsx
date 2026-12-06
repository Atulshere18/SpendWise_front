import { useEffect, useState } from "react";
import { Menu, Search, LogOut, ArrowUpRight, Wifi, WifiOff, LoaderCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import ThemeSelector from "../ui/ThemeSelector";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const pageTitles = {
  "/": "Overview",
  "/transactions": "Transactions",
  "/accounts": "Accounts",
  "/budgets": "Budgets",
  "/recurring": "Recurring payments",
  "/goals": "Savings goals",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

export default function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [health, setHealth] = useState("checking");
  const [healthMessage, setHealthMessage] = useState("Checking API and database connection");

  useEffect(() => {
    let active = true;

    api.get("/api/v1/health", { timeout: 8000 })
      .then((response) => {
        if (!active) return;
        const database = response.data?.data?.database;
        if (response.data?.success && database === "connected") {
          setHealth("connected");
          setHealthMessage("SpendWise API and MongoDB are connected");
        } else {
          setHealth("offline");
          setHealthMessage(response.data?.message || "Database is not connected");
        }
      })
      .catch((error) => {
        if (!active) return;
        setHealth("offline");
        setHealthMessage(
          error.code === "ECONNABORTED"
            ? "API health check timed out"
            : "API is unreachable. Check VITE_API_URL and backend CORS settings."
        );
      });

    return () => { active = false; };
  }, []);

  const initials = (user?.name || user?.email || "SW")
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const currentPath = location.pathname === "/transactions/new"
    ? "/transactions"
    : location.pathname;
  const pageTitle = pageTitles[currentPath] || "Workspace";

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const submitSearch = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/transactions?search=${encodeURIComponent(query)}` : "/transactions");
  };

  return (
    <header className="sw-topbar flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          aria-controls="spendwise-sidebar"
          className="sw-icon-button lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="hidden min-w-0 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] sw-text-muted">SpendWise workspace</p>
          <p className="mt-0.5 truncate text-[14px] font-bold tracking-[-0.02em]">{pageTitle}</p>
        </div>
        <div className="min-w-0 sm:hidden">
          <p className="truncate text-[13px] font-bold tracking-[-0.02em]">{pageTitle}</p>
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] sw-text-muted">SpendWise</p>
        </div>

        <form
          className="sw-search ml-1 hidden md:flex"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            navigate(search.trim() ? `/transactions?search=${encodeURIComponent(search.trim())}` : "/transactions");
          }}
        >
          <Search size={16} className="shrink-0 sw-text-muted" />
          <input
            type="search"
            placeholder="Search transactions..."
            aria-label="Search transactions"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={submitSearch}
          />
          <kbd className="rounded-md border px-1.5 py-0.5 text-[10px] sw-text-muted" style={{ borderColor: "var(--sw-border)" }}>↵</kbd>
        </form>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div
          className="hidden items-center gap-2 rounded-full border px-3 py-2 text-[10px] font-semibold md:inline-flex"
          style={{ borderColor: "var(--sw-border)", background: "var(--sw-surface)" }}
          role="status"
          aria-live="polite"
          title={healthMessage}
        >
          {health === "checking" ? (
            <LoaderCircle size={13} className="animate-spin sw-text-muted" />
          ) : health === "connected" ? (
            <Wifi size={13} style={{ color: "var(--sw-income)" }} />
          ) : (
            <WifiOff size={13} className="text-red-500" />
          )}
          <span className={health === "offline" ? "text-red-500" : "sw-text-muted"}>
            {health === "checking" ? "Checking connection" : health === "connected" ? "Database connected" : "API unavailable"}
          </span>
        </div>

        <ThemeSelector />
        <span className="hidden h-8 w-px sm:block" style={{ background: "var(--sw-border)" }} />

        <button
          type="button"
          onClick={() => navigate("/settings")}
          aria-label="Open account settings"
          className="group flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-[var(--sw-surface-secondary)]"
        >
          <span className="sw-avatar">{initials || "SW"}</span>
          <span className="hidden min-w-0 text-left lg:block">
            <span className="block max-w-36 truncate text-[12px] font-bold">{user?.name || "My account"}</span>
            <span className="mt-0.5 block max-w-36 truncate text-[10px] sw-text-muted">{user?.email || "Personal workspace"}</span>
          </span>
          <ArrowUpRight size={14} className="mr-1 hidden sw-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 lg:block" />
        </button>

        <button type="button" onClick={handleLogout} title="Sign out" aria-label="Sign out" className="sw-icon-button">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
