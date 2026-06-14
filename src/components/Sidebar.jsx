import { Icon } from "./Icon.jsx";
import { LINKS } from "../config/arc.js";

const NAV = [
  { id: "deploy", label: "Deploy Token", icon: "rocket" },
  { id: "tokens", label: "My Tokens", icon: "list" },
];

const RESOURCES = [
  { label: "Claim Faucet", href: LINKS.faucet, icon: "fuel" },
  { label: "Arc Explorer", href: LINKS.explorer, icon: "external" },
  { label: "Docs", href: LINKS.docs, icon: "external" },
];

export function Sidebar({ active, onNavigate, mobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`theme-surface fixed lg:static z-40 top-0 left-0 h-full w-64 shrink-0 border-r border-app bg-card flex flex-col transform transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-app">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-white">
            <Icon name="spark" className="w-5 h-5" />
          </span>
          <div className="leading-tight">
            <div className="font-bold text-app">Arc Token</div>
            <div className="text-[11px] text-muted -mt-0.5">Terminal</div>
          </div>
          <button
            className="ml-auto lg:hidden text-muted hover:text-app"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-white shadow-glow"
                    : "text-muted hover:text-app hover:bg-card2"
                }`}
              >
                <Icon name={item.icon} className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Resources footer */}
        <div className="px-3 py-4 border-t border-app">
          <div className="px-3 text-[11px] uppercase tracking-wider text-muted mb-2">
            Resources
          </div>
          <div className="space-y-0.5">
            {RESOURCES.map((r) => (
              <a
                key={r.label}
                href={r.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:text-accent hover:bg-card2 transition-colors"
              >
                <Icon name={r.icon} className="w-4 h-4" />
                {r.label}
                <Icon name="external" className="w-3.5 h-3.5 ml-auto opacity-60" />
              </a>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
