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
  { icon: ReceiptText, title: "All your activity together", copy: "Organize income, expenses and transfers." },
  { icon: Target, title: "Goals that keep you focused", copy: "Give your saving plans a clear direction." },
  { icon: ChartNoAxesCombined, title: "Insights you can use", copy: "Review patterns and make informed choices." },
];

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create your account.");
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
        <div className="relative z-10">
          <div className="mb-20 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-[14px] border border-white/15 bg-white/10 text-white">
              <Wallet size={22} />
            </div>
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.04em]">SpendWise</p>
              <p className="text-[10px] font-semibold tracking-[0.17em] text-emerald-100/65">PERSONAL FINANCE</p>
            </div>
          </div>

          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200">Start with a clear view</p>
          <h1 className="max-w-[540px] text-4xl font-semibold leading-[1.12] tracking-[-0.055em] sm:text-5xl xl:text-[56px]">
            Build better money habits, one step at a time.
          </h1>
          <p className="mt-6 max-w-[460px] text-[14px] leading-7 text-emerald-50/70">
            Create your workspace and bring everyday money decisions into focus.
          </p>

          <div className="mt-12 max-w-[480px] space-y-5">
            {highlights.map(({ icon: Icon, title, copy }) => (
              <div key={title} className="flex items-start gap-4">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.07] text-emerald-200">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block text-[13px] font-semibold text-white">{title}</span>
                  <span className="mt-1 block text-[12px] leading-5 text-emerald-50/60">{copy}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-[11px] text-emerald-50/50">
          <ShieldCheck size={14} />
          <span>A personal space for your financial records.</span>
        </div>
      </section>

      <section className="sw-auth-panel">
        <div className="sw-auth-form-shell">
          <div className="mb-7 flex items-center gap-3 md:hidden">
            <div className="sw-brand-mark"><Wallet size={21} /></div>
            <div>
              <p className="text-[17px] font-extrabold tracking-[-0.04em]">SpendWise</p>
              <p className="text-[10px] font-semibold tracking-[0.12em] sw-text-muted">PERSONAL FINANCE</p>
            </div>
          </div>

          <div className="mb-7">
            <p className="sw-kicker">Get started</p>
            <h2 className="mt-2 text-[30px] font-extrabold leading-tight tracking-[-0.055em]">Create your account</h2>
            <p className="mt-2 text-[13px] sw-text-muted">Set up your personal finance workspace.</p>
          </div>

          <div className="sw-card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="name" className="sw-auth-input-label">Full name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className="sw-input sw-auth-input"
                />
              </div>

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
                    autoComplete="new-password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create a password"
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
                <p className="mt-2 text-[11px] leading-5 sw-text-muted">Choose a strong password that meets the server's requirements.</p>
              </div>

              <button type="submit" disabled={loading} className="sw-button-primary w-full !min-h-12 !rounded-xl">
                {loading ? "Creating account…" : "Create account"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="mt-6 text-center text-[12px] sw-text-muted">
              Already have an account?{" "}
              <Link to="/login" className="font-bold" style={{ color: "var(--sw-primary)" }}>Sign in</Link>
            </p>
          </div>

          <p className="mt-6 text-center text-[11px] sw-text-muted">
            Your account is personal. Only add financial records that belong to you.
          </p>
        </div>
      </section>
    </main>
  );
}
