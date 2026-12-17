import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { AppShell } from "@/components/wsa/AppShell";
import { useApp } from "@/contexts/AppContext";
import { CompanyTab } from "@/components/administration/CompanyTab";
import { UsersTab } from "@/components/administration/UsersTab";
import { SecurityTab } from "@/components/administration/SecurityTab";

export const Route = createFileRoute("/administration")({
  head: () => ({
    meta: [
      { title: "Account — LNF Pay" },
      {
        name: "description",
        content:
          "Manage your LNF Pay company profile, users and permissions, USD/EUR/GBP bank accounts and account security.",
      },
    ],
  }),
  component: Administration,
});

const SIDEBAR = {
  title: "Account",
  items: [
    { label: "Company", to: "/administration", hash: "#company" },
    { label: "Users", to: "/administration", hash: "#users" },
    { label: "Security", to: "/administration", hash: "#security" },
  ],
};

type Section = "company" | "users" | "security";
const TITLES: Record<Section, string> = {
  company: "Company profile",
  users: "Company profile",
  security: "Account",
};

function Administration() {
  const { user } = useApp();
  const raw = useRouterState({ select: (s) => s.location.hash }).replace(
    /^#/,
    "",
  );
  const section: Section =
    raw === "users" || raw === "security" ? raw : "company";

  return (
    <AppShell sidebar={SIDEBAR}>
      <h1 className="text-[34px] font-bold leading-tight tracking-tight text-brand-ink">
        {TITLES[section]}
      </h1>
      {section === "company" && <CompanyTab userData={user} />}
      {section === "users" && <UsersTab />}
      {section === "security" && <SecurityTab />}
    </AppShell>
  );
}
