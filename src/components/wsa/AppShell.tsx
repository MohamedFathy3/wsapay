// src/components/wsa/AppShell.tsx
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { HelpCircle, LogOut, Moon, Sun } from "lucide-react";
import { shownBalances } from "@/lib/currency-status";
import type { ReactNode } from "react";
import { useApp } from "@/contexts/AppContext";
import { NotificationDropdown } from "./NotificationDropdown";

const NAV = [
  { label: "Home", to: "/dashboard" },
  { label: "Payments", to: "/payments/send" },
  { label: "Partners", to: "/partners" },
  { label: "Statements", to: "/transactions" },
  { label: "Account", to: "/administration" },
] as const;

/** الصفحات اللي تعتبر تابعة لكل بند في القايمة العلوية */
const NAV_SECTIONS: Record<string, string[]> = {
  "/dashboard": ["/dashboard"],
  "/payments/send": ["/payments"],
  "/partners": ["/partners"],
  "/transactions": ["/transactions", "/reports"],
  "/administration": ["/administration", "/security"],
};

interface TabItem {
  label: string;
  hint?: string;
  to: string;
  hash?: string;
}

interface Props {
  children: ReactNode;
  /** تبويبات الصفحة (بتظهر تحت العنوان زي تصميم LNF Pay الجديد) */
  sidebar?: { title: string; items: TabItem[] };
}

export function AppShell({ children, sidebar }: Props) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const { user, logout, theme, toggleTheme } = useApp();

  const companyName =
    user?.displayName || user?.email_company || user?.name || "Company";
  const memberId = user?.id ? `LNF-${user.id}` : "";

  const isNavActive = (to: string) =>
    (NAV_SECTIONS[to] ?? [to]).some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    );

  const isTabMatch = (item: TabItem) =>
    pathname === item.to &&
    (item.hash
      ? hash === item.hash ||
        hash === item.hash.replace(/^#/, "") ||
        (!hash &&
          (item.hash === "#profile" || item.hash === sidebar?.items[0]?.hash))
      : true);
  const activeTab = sidebar?.items.find(isTabMatch)?.label;

  const handleLogout = () => {
    logout();
    navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* ===== القايمة العلوية ===== */}
      <header className="brand-panel sticky top-0 z-30">
        <div className="mx-auto flex h-[68px] max-w-[1360px] items-center gap-6 px-6">
          <Link to="/dashboard" className="shrink-0">
            <img
              src="/lnf-pay-logo-white.png"
              alt="LNF Pay"
              className="h-9 w-auto object-contain"
            />
          </Link>

          <nav
            className="mx-auto hidden items-center gap-2 lg:flex"
            aria-label="Main"
          >
            {NAV.map((item) => {
              const active = isNavActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-4 py-2 text-[15px] font-medium transition-colors ${
                    active
                      ? "font-semibold text-white"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3 -bottom-[13px] h-[3px] rounded-full bg-brand-magenta" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-4 text-white/85 lg:ml-0">
            <NotificationDropdown />
            <button
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className="hover:text-white"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
            <Link to="/help" aria-label="Help" className="hover:text-white">
              <HelpCircle className="h-5 w-5" />
            </Link>
            <span className="h-6 w-px bg-white/20" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-medium hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* قايمة الموبايل */}
        <nav
          className="flex gap-1 overflow-x-auto border-t border-white/10 px-4 lg:hidden"
          aria-label="Main mobile"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`whitespace-nowrap px-3 py-2.5 text-sm ${
                isNavActive(item.to)
                  ? "font-semibold text-white"
                  : "text-white/70"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* ===== شريط الشركة والأرصدة ===== */}
      <div className="bg-secondary/50 shadow-[0_1px_0_0_color-mix(in_oklab,var(--border)_35%,transparent)]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-6 gap-y-1 px-6 py-3.5 text-sm">
          <span className="font-semibold text-foreground">{companyName}</span>
          {memberId && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
              <span className="text-foreground/80">Member ID {memberId}</span>
            </>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-x-5">
            {shownBalances(user?.balances).map((b, i) => (
              <span
                key={b.currency}
                className="flex items-center gap-5 font-semibold"
              >
                {i > 0 && (
                  <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                )}
                {b.currency}{" "}
                {parseFloat(b.balance).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ===== المحتوى ===== */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-6 py-8">
        {sidebar && (
          <nav
            className="mb-6 flex flex-wrap gap-2 pb-1"
            aria-label={sidebar.title}
          >
            {sidebar.items.map((item) => {
              const active = item.label === activeTab;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  {...(item.hash ? { hash: item.hash } : {})}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-5 py-2.5 text-[15px] font-semibold transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-primary hover:bg-primary/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
        {children}
      </main>

      {/* ===== الفوتر ===== */}
      <footer className="bg-card shadow-[0_-8px_24px_-20px_oklch(0.3_0.1_252/0.25)]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-5 gap-y-2 px-6 py-5 text-sm text-foreground/80">
          <Link to="/help" className="hover:text-primary">
            Help &amp; support
          </Link>
          <span aria-hidden>·</span>
          <Link to="/terms" className="hover:text-primary">
            Terms
          </Link>
          <span aria-hidden>·</span>
          <Link to="/privacy" className="hover:text-primary">
            Privacy
          </Link>
          <span aria-hidden>·</span>
          <Link to="/contact" className="hover:text-primary">
            Contact
          </Link>
          <span className="ml-auto text-muted-foreground">
            © 2026 LNF. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
