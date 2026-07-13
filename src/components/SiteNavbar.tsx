import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MoonIcon, SunIcon, useTheme } from "../lib/theme";

type NavItem = {
  label: string;
  to: "/" | "/believe" | "/pulse" | "/sharpeye" | "/lets-connect";
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Believe", to: "/believe" },
  { label: "Pulse", to: "/pulse" },
  { label: "SharpEye", to: "/sharpeye" },
  { label: "Lets connect", to: "/lets-connect" },
];

const THEME_TOGGLE_ROUTES = new Set(["/", "/believe"]);

export function SiteNavbar() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const showThemeToggle = THEME_TOGGLE_ROUTES.has(pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-4 z-40 flex justify-center px-3 md:top-5 md:px-6">
      <div className="pointer-events-auto w-full max-w-6xl">
        <div className="relative rounded-2xl">
          <div className="relative flex min-h-[140px] items-center justify-center px-2 md:min-h-[140px] md:px-6">
            <Link
              to="/"
              className="absolute left-2 flex items-center transition-opacity duration-500 ease-cinematic hover:opacity-90 md:left-6"
              aria-label="Hexaflo home"
            >
              <img
                src="/logo-1.png"
                alt="Hexaflo"
                className="h-[50px] w-[50px] object-contain md:h-[75px] md:w-[75px]"
              />
            </Link>

            <nav className="hidden items-center justify-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                const isCta = item.to === "/lets-connect";
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={
                      isCta
                        ? "inline-flex h-10 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--gold)_36%,transparent)] bg-[color-mix(in_oklab,var(--gold)_12%,transparent)] px-5 text-center font-mono text-[0.64rem] uppercase tracking-[0.24em] text-heading transition-all duration-500 ease-cinematic hover:scale-[1.02] hover:border-[color-mix(in_oklab,var(--gold)_62%,transparent)] hover:bg-[color-mix(in_oklab,var(--gold)_20%,transparent)]"
                        : "relative inline-flex h-10 items-center justify-center rounded-full px-4 font-mono text-[0.63rem] uppercase tracking-[0.23em] text-body transition-all duration-500 ease-cinematic hover:text-heading"
                    }
                    style={isCta ? undefined : { color: active ? "var(--heading)" : undefined }}
                  >
                    {!isCta && (
                      <span
                        className="absolute left-1/2 top-[7px] h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--gold)] transition-opacity duration-500 ease-cinematic"
                        style={{ opacity: active ? 0.9 : 0 }}
                      />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="absolute right-2 flex items-center gap-2 md:right-6">
              {showThemeToggle && (
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-heading transition-all duration-500 ease-cinematic hover:scale-105"
                >
                  {theme === "dark" ? <SunIcon /> : <MoonIcon />}
                </button>
              )}

              <button
                type="button"
                aria-label="Toggle navigation menu"
                onClick={() => setOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-heading transition-all duration-500 ease-cinematic hover:scale-105 md:hidden"
              >
              <span className="relative h-3.5 w-5">
                <span
                  className="absolute left-0 top-0 h-[1.5px] w-full rounded-full bg-current transition-all duration-500 ease-cinematic"
                  style={{
                    transform: open ? "translateY(6px) rotate(45deg)" : "translateY(0) rotate(0deg)",
                  }}
                />
                <span
                  className="absolute left-0 top-[6px] h-[1.5px] w-full rounded-full bg-current transition-opacity duration-300 ease-cinematic"
                  style={{ opacity: open ? 0 : 1 }}
                />
                <span
                  className="absolute left-0 top-3 h-[1.5px] w-full rounded-full bg-current transition-all duration-500 ease-cinematic"
                  style={{
                    transform: open ? "translateY(-6px) rotate(-45deg)" : "translateY(0) rotate(0deg)",
                  }}
                />
              </span>
            </button>
            </div>
          </div>

          <div
            className="overflow-hidden transition-all duration-500 ease-cinematic md:hidden"
            style={{
              maxHeight: open ? 320 : 0,
              opacity: open ? 1 : 0,
            }}
          >
            <nav className="grid place-items-center gap-1 px-3 py-3">
              {NAV_ITEMS.map((item) => {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="inline-flex h-10 min-w-[220px] items-center justify-center rounded-xl px-3 text-center font-mono text-[0.64rem] uppercase tracking-[0.24em] text-body transition-all duration-500 ease-cinematic"
                    style={{
                      color: active ? "var(--heading)" : undefined,
                      backgroundColor: active
                        ? "color-mix(in oklab, var(--blue) 18%, transparent)"
                        : "transparent",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}
