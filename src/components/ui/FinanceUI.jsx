import { LoaderCircle, AlertCircle, Inbox, X } from "lucide-react";

export function PageHeader({ title, description, action }) {
  return <div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>{description && <p className="mt-1 text-sm sw-text-muted">{description}</p>}</div>{action}</div>;
}
export function Field({ label, children }) {
  return <label className="block space-y-1.5"><span className="block text-sm font-medium">{label}</span>{children}</label>;
}
export function TextField({ label, ...props }) {
  return <Field label={label}><input className="sw-input" {...props} /></Field>;
}
export function SelectField({ label, children, ...props }) {
  return <Field label={label}><select className="sw-input" {...props}>{children}</select></Field>;
}
export function Modal({ title, onClose, children, wide = false }) {
  return <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/45 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div role="dialog" aria-modal="true" aria-label={title} className={"sw-card my-auto w-full " + (wide ? "max-w-3xl" : "max-w-xl") + " p-5 sm:p-6"}><div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{title}</h2><button type="button" className="rounded-lg p-2 sw-text-muted hover:bg-black/5" onClick={onClose} aria-label="Close"><X size={18}/></button></div>{children}</div></div>;
}
export function StateBlock({ loading, error, empty, onRetry }) {
  if (loading) return <div className="flex min-h-48 items-center justify-center gap-2 sw-text-muted"><LoaderCircle className="animate-spin" size={19}/>Loading…</div>;
  if (error) return <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center"><AlertCircle className="text-red-500" size={24}/><p className="text-sm text-red-500">{error}</p>{onRetry && <button className="sw-button-secondary" onClick={onRetry}>Try again</button>}</div>;
  if (empty) return <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center sw-text-muted"><Inbox size={26}/><p className="text-sm">{empty}</p></div>;
  return null;
}
export function Badge({ children, tone = "neutral" }) {
  const styles = { neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300", green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300", red: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300", amber: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300" };
  return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-medium " + (styles[tone] || styles.neutral)}>{children}</span>;
}
export function ErrorText({ children }) { return children ? <p role="alert" className="text-sm text-red-500">{children}</p> : null; }
