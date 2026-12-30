import { Monitor, Moon, Sun } from "lucide-react";

type Choice = "light" | "dark" | "system";

interface ThemeSwitcherProps {
  label: string;
  systemLabel: string;
  value: Choice;
  onChange: (value: Choice) => void;
}

export function ThemeSwitcher({
  label,
  systemLabel,
  value,
  onChange,
}: ThemeSwitcherProps) {
  const choices = [
    { id: "light" as const, icon: Sun, name: "Light" },
    { id: "dark" as const, icon: Moon, name: "Dark" },
    { id: "system" as const, icon: Monitor, name: systemLabel },
  ];

  return (
    <div className="flex items-center justify-between px-2 py-1 text-sm text-ink">
      {label}
      <div role="group" aria-label={label} className="flex rounded-lg bg-line/60 p-0.5">
        {choices.map(({ id, icon: Icon, name }) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={value === id}
            aria-label={name}
            title={name}
            className={`flex h-7 w-9 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              value === id ? "bg-surface text-ink" : "text-muted hover:text-ink"
            }`}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </div>
  );
}
