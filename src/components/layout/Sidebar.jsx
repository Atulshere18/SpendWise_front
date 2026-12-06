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
  Sparkles,
} from "lucide-react";

const primaryNavigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { label: "Accounts", path: "/accounts", icon: CreditCard },
  { label: "Budgets", path: "/budgets", icon: Wallet },
  { label: "Recurring", path: "/recurring", icon: Repeat },
  { label: "Savings goals", path: "/goals", icon: Target },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

function NavigationLink({ item, onClose }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.path === "/"}
      onClick={onClose}
      className={({ isActive }) => "sw-nav-link"}
      style={({ isActive }) => ({})}
      data-active={undefined}
    >
      {({ isActive }) => (
        <>
          <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
          <span>{item.label}</span>
          {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full" style={{ background: "var(--sw-primary)" }} />}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        id="spendwise-sidebar"
        className={
          "sw-sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col transition-transform duration-200 " +
          (open ? "translate-x-0" : "-translate-x-full lg:translate-x-0")
        }
        aria-label="Main navigation"
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b px-5 sw-divider">
          <div className="flex min-w-0 items-center gap-3">
            <div className="sw-brand-mark"><Wallet size={21} strokeWidth={2.2} /></div>
            <div className="min-w-0">
              <p className="truncate text-[16px] font-extrabold tracking-[-0.045em]">SpendWise</p>
              <p className="text-[10px] font-medium tracking-[0.04em] sw-text-muted">PERSONAL FINANCE</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="sw-icon-button h-9 w-9 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sw-sidebar-scroll flex-1 space-y-1 px-3.5 py-6">
          <p className="sw-nav-label mb-3">Workspace</p>
          {primaryNavigation.map((item) => (
            <NavigationLink key={item.path} item={item} onClose={onClose} />
          ))}

          <div className="pb-2 pt-7">
            <p className="sw-nav-label">Preferences</p>
          </div>
          <NavLink
            to="/settings"
            onClick={onClose}
            className="sw-nav-link"
            data-active={undefined}
          >
            {({ isActive }) => (
              <>
                <Settings size={18} strokeWidth={1.9} aria-hidden="true" />
                <span>Settings</span>
                {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full" style={{ background: "var(--sw-primary)" }} />}
              </>
            )}
          </NavLink>
        </nav>

        <div className="shrink-0 border-t p-4 sw-divider">
          <div className="overflow-hidden rounded-xl border p-3.5" style={{ borderColor: "var(--sw-border)", background: "linear-gradient(145deg, var(--sw-surface-secondary), var(--sw-surface))" }}>
            <div className="mb-2 flex items-center gap-2" style={{ color: "var(--sw-primary)" }}>
              <Sparkles size={15} />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em]">Money clarity</span>
            </div>
            <p className="text-[12px] font-semibold">Your finances, in one place.</p>
            <p className="mt-1 text-[11px] leading-relaxed sw-text-muted">Track spending, plan ahead and build better habits.</p>
          </div>
        </div>
      </aside>
    </>
  );
}
