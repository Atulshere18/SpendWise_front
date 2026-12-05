import { useState } from "react";
import { Menu, Search, ChevronDown, LogOut } from "lucide-react";
import ThemeSelector from "../ui/ThemeSelector";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const initials = (user?.name || user?.email || "SW")
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const submitSearch = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const query = search.trim();
      if (query) navigate(`/transactions?search=${encodeURIComponent(query)}`);
      else navigate("/transactions");
    }
  };

  return (
    <header
      className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b px-4 sm:px-6 lg:px-8"
      style={{ background: "var(--sw-surface)", borderColor: "var(--sw-border)" }}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 sw-text-muted hover:bg-black/5 lg:hidden"
        >
          <Menu size={22} />
        </button>
        <div
          className="hidden items-center gap-2 rounded-xl border px-3 sm:flex"
          style={{ borderColor: "var(--sw-border)" }}
        >
          <Search size={17} className="sw-text-muted" />
          <input
            type="search"
            placeholder="Search transactions..."
            className="h-10 w-52 bg-transparent text-sm outline-none"
            aria-label="Search transactions"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={submitSearch}
          />
          <kbd className="rounded border px-1.5 py-0.5 text-[10px] sw-text-muted">↵</kbd>
        </div>
        <span className="text-sm font-semibold sm:hidden">SpendWise</span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <ThemeSelector />
        <div
          className="hidden h-9 w-px sm:block"
          style={{ background: "var(--sw-border)" }}
        />
        <button
          type="button"
          onClick={() => navigate("/settings")}
          aria-label="Open settings"
          className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-black/5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
            {initials || "SW"}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-semibold">{user?.name || "My Account"}</p>
            <p className="text-xs sw-text-muted">{user?.email || "Personal"}</p>
          </div>
          <ChevronDown size={16} className="hidden sw-text-muted md:block" />
        </button>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-xl p-2 sw-text-muted hover:bg-black/5"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}
