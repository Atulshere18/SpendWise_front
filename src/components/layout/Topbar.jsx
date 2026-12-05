
import { Menu, Search, Bell, ChevronDown } from "lucide-react";
import ThemeSelector from "../ui/ThemeSelector";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
export default function Topbar({ onMenuClick }) {
    const navigate = useNavigate();
const { user, logout } = useAuth();

const handleLogout = async () => {
  await logout();
  navigate("/login", { replace: true });
};
  return (
    <header
      className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b px-4 sm:px-6 lg:px-8"
      style={{
        background: "var(--sw-surface)",
        borderColor: "var(--sw-border)",
      }}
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

        <div className="hidden items-center gap-2 rounded-xl border px-3 sm:flex"
          style={{ borderColor: "var(--sw-border)" }}>
          <Search size={17} className="sw-text-muted" />
          <input
            type="search"
            placeholder="Search transactions..."
            className="h-10 w-52 bg-transparent text-sm outline-none"
            aria-label="Search transactions"
          />
          <kbd className="rounded border px-1.5 py-0.5 text-[10px] sw-text-muted">
            /
          </kbd>
        </div>

        <span className="text-sm font-semibold sm:hidden">SpendWise</span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <ThemeSelector />

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2 sw-text-muted hover:bg-black/5"
        >
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500 ring-2"
            style={{ ringColor: "var(--sw-surface)" }} />
        </button>

        <div
          className="hidden h-9 w-px sm:block"
          style={{ background: "var(--sw-border)" }}
        />

        <button
          type="button"
          className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-black/5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
            AS
          </div>
          <div className="hidden text-left md:block">
          <p className="text-sm font-semibold">
            {user?.name || "My Account"}
            </p>
            <p className="text-xs sw-text-muted">
            {user?.email || "Personal"}
            </p>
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
