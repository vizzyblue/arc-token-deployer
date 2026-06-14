import { Icon } from "./Icon.jsx";

// Dismissible inline banner. variant: error | warning | info | success
const STYLES = {
  error: {
    border: "border-red-500/40",
    bg: "bg-red-500/10",
    text: "text-red-400",
    icon: "alert",
  },
  warning: {
    border: "border-amber-500/40",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    icon: "alert",
  },
  info: {
    border: "border-accent/40",
    bg: "bg-accent/10",
    text: "text-accent",
    icon: "alert",
  },
  success: {
    border: "border-emerald-500/40",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    icon: "check",
  },
};

export function Banner({
  variant = "info",
  children,
  onDismiss,
  action,
  className = "",
}) {
  const s = STYLES[variant] || STYLES.info;
  return (
    <div
      className={`flex items-start gap-3 rounded-lg border ${s.border} ${s.bg} px-4 py-3 animate-fade-in ${className}`}
      role="alert"
    >
      <span className={`mt-0.5 ${s.text}`}>
        <Icon name={s.icon} className="w-5 h-5" />
      </span>
      <div className="flex-1 text-sm leading-relaxed text-app">{children}</div>
      {action ? <div className="shrink-0">{action}</div> : null}
      {onDismiss ? (
        <button
          onClick={onDismiss}
          className="shrink-0 text-muted hover:text-app transition-colors"
          aria-label="Dismiss"
        >
          <Icon name="x" className="w-4 h-4" />
        </button>
      ) : null}
    </div>
  );
}
