
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border p-1"
      style={{
        background: "var(--sw-surface)",
        borderColor: "var(--sw-border)",
      }}
      aria-label="Choose appearance"
    >
      {themes.map(({ value, label, icon: Icon }) => {
        const active = theme === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-label={`${label} theme`}
            aria-pressed={active}
            title={label}
            className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
            style={{
              background: active
                ? "var(--sw-primary-soft)"
                : "transparent",
              color: active
                ? "var(--sw-primary)"
                : "var(--sw-text-secondary)",
            }}
          >
            <Icon size={17} strokeWidth={2} />
          </button>
        );
      })}
    </div>
  );
}
