import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Wallet,
  Eye,
  EyeOff,
  ArrowRight,
  ChartNoAxesCombined,
  Target,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ThemeSelector from "../../components/ui/ThemeSelector";

const highlights = [
  { icon: ReceiptText, title: "Understand your spending", copy: "Keep everyday transactions organized in one place." },
  { icon: Target, title: "Plan with intention", copy: "Set budgets and savings goals that feel achievable." },
  { icon: ChartNoAxesCombined, title: "See the bigger picture", copy: "Use clear summaries to understand your cash flow." },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="sw-auth-layout relative">
      <div className="fixed right-5 top-5 z-20 sm:right-7 sm:top-7">
        <ThemeSelector />
      </div>

      <section className="sw-auth-story">
        <div className="sw-auth-story-content relative z-10">
          <div className="sw-auth-brand flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-[14px] border border-white/15 bg-white/10 text-white">
              <Wallet size={22} />
            </div>
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.04em]">SpendWise</p>
              <p className="text-[10px] font-semibold tracking-[0.17em] text-emerald-100/65">PERSONAL FINANCE</p>
            </div>
          </div>

          <div className="sw-auth-intro">
            <p className="sw-auth-kicker">Money, made clearer</p>
            <h1 className="sw-auth-title">A calmer way to manage your money.</h1>
            <p className="sw-auth-description">Bring your accounts, spending, budgets and savings goals into one thoughtful workspace.</p>
          </div>

          <div className="sw-auth-highlights">
            {highlights.map(({ icon: Icon, title, copy }) => (
              <div key={title} className="sw-auth-highlight">
                <span className="sw-auth-highlight-icon">
                  <Icon size={18} />
                </span>
                <span className="sw-auth-highlight-copy">
                  <span className="sw-auth-highlight-title">{title}</span>
                  <span className="sw-auth-highlight-description">{copy}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="sw-auth-footnote relative z-10 flex items-center gap-2 text-[11px] text-emerald-50/50">
          <ShieldCheck size={14} />
          <span>Your financial workspace, organized around you.</span>
        </div>
      </section>

      <section className="sw-auth-panel">
        <div className="sw-auth-form-shell">
          <div className="mb-7 hidden items-center gap-3 max-[1020px]:flex">
            <div className="sw-brand-mark"><Wallet size={21} /></div>
            <div>
              <p className="text-[17px] font-extrabold tracking-[-0.04em]">SpendWise</p>
              <p className="text-[10px] font-semibold tracking-[0.12em] sw-text-muted">PERSONAL FINANCE</p>
            </div>
          </div>

          <div className="mb-7">
            <p className="sw-kicker">Welcome back</p>
            <h2 className="mt-2 text-[30px] font-extrabold leading-tight tracking-[-0.055em]">Sign in to SpendWise</h2>
            <p className="mt-2 text-[13px] sw-text-muted">Pick up where you left off with your finances.</p>
          </div>

          <div className="sw-card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="email" className="sw-auth-input-label">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="sw-input sw-auth-input"
                />
              </div>

              <div>
                <label htmlFor="password" className="sw-auth-input-label">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="sw-input sw-auth-input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="sw-icon-button absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="sw-button-primary w-full !min-h-12 !rounded-xl">
                {loading ? "Signing in…" : "Sign in"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1" style={{ background: "var(--sw-border)" }} />
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] sw-text-muted">New to SpendWise?</span>
              <span className="h-px flex-1" style={{ background: "var(--sw-border)" }} />
            </div>

            <Link to="/register" className="sw-button-secondary w-full !min-h-12 !rounded-xl">
              Create an account
            </Link>
          </div>

          <p className="mt-6 text-center text-[11px] sw-text-muted">
            By continuing, you agree to use SpendWise responsibly to manage your own financial records.
          </p>
        </div>
      </section>
    </main>
  );
}
