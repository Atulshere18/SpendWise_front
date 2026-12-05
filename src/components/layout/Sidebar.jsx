
import { NavLink } from "react-router-dom";
import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  CreditCard,
  Target,
  Repeat,
  ChartNoAxesCombined,
  Settings,
  X,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { label: "Accounts", path: "/accounts", icon: CreditCard },
  { label: "Budgets", path: "/budgets", icon: Wallet },
  { label: "Recurring", path: "/recurring", icon: Repeat },
  { label: "Savings Goals", path: "/goals", icon: Target },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`sw-sidebar fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b px-6 sw-divider">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Wallet size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">SpendWise</h1>
              <p className="text-xs sw-text-muted">Personal Finance</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 sw-text-muted hover:bg-black/5 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] sw-text-muted">
            Overview
          </p>

          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : "sw-text-muted hover:bg-black/5 hover:text-[var(--sw-text)]"
                }`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}

          <div className="pb-2 pt-7">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] sw-text-muted">
              Preferences
            </p>
          </div>

          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "sw-text-muted hover:bg-black/5 hover:text-[var(--sw-text)]"
              }`
            }
          >
            <Settings size={19} strokeWidth={1.8} />
            Settings
          </NavLink>
        </nav>

        <div className="border-t p-4 sw-divider">
          <div className="rounded-xl p-3" style={{ background: "var(--sw-surface-secondary)" }}>
            <p className="text-sm font-semibold">Your finances, simplified.</p>
            <p className="mt-1 text-xs sw-text-muted">
              Track smarter. Save better.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
