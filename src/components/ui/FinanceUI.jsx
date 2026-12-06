import { LoaderCircle, AlertCircle, Inbox, X } from "lucide-react";

export function PageHeader({ title, description, action }) {
  return (
    <header className="sw-page-header">
      <div className="min-w-0">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="sw-page-header-action">{action}</div>}
    </header>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block min-w-0 space-y-2">
      <span className="block text-[12px] font-semibold">{label}</span>
      {children}
    </label>
  );
}

export function TextField({ label, ...props }) {
  return <Field label={label}><input className="sw-input" {...props} /></Field>;
}

export function SelectField({ label, children, ...props }) {
  return <Field label={label}><select className="sw-input" {...props}>{children}</select></Field>;
}

export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="sw-modal-backdrop fixed inset-0 z-[100] overflow-y-auto"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={"sw-card sw-modal my-auto w-full " + (wide ? "max-w-3xl" : "max-w-xl") + " p-5 sm:p-6"}
      >
        <div className="sw-modal-header mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="sw-kicker">SpendWise</p>
            <h2 className="mt-1 text-[17px] font-bold tracking-[-0.025em]">{title}</h2>
          </div>
          <button
            type="button"
            className="sw-icon-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StateBlock({ loading, error, empty, onRetry }) {
  if (loading) {
    return (
      <div className="sw-state-block">
        <LoaderCircle className="animate-spin" size={22} style={{ color: "var(--sw-primary)" }} />
        <p className="text-[12px] font-medium">Loading your data…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sw-state-block">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300">
          <AlertCircle size={19} />
        </span>
        <p role="alert" className="max-w-lg text-[12px] text-red-600 dark:text-red-300">{error}</p>
        {onRetry && <button className="sw-button-secondary mt-1" onClick={onRetry}>Try again</button>}
      </div>
    );
  }

  if (empty) {
    return (
      <div className="sw-state-block">
        <span className="grid h-11 w-11 place-items-center rounded-2xl" style={{ color: "var(--sw-primary)", background: "var(--sw-primary-soft)" }}>
          <Inbox size={21} />
        </span>
        <p className="max-w-md text-[12px]">{empty}</p>
      </div>
    );
  }

  return null;
}

export function Badge({ children, tone = "neutral" }) {
  const styles = {
    neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    red: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  };
  return <span className={"sw-badge " + (styles[tone] || styles.neutral)}>{children}</span>;
}

export function ErrorText({ children }) {
  return children ? <p role="alert" className="text-[12px] font-medium text-red-600 dark:text-red-300">{children}</p> : null;
}
