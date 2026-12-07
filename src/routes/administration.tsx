/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { useState, useEffect } from "react";
import { AppShell } from "@/components/wsa/AppShell";
import { useApp } from "@/contexts/AppContext";

import { ProfileTab } from "@/components/administration/ProfileTab";
import { UsersTab } from "@/components/administration/UsersTab";
import { BankAccountsTab } from "@/components/administration/BankAccountsTab";
import { SettingsTab } from "@/components/administration/SettingsTab";

export const Route = createFileRoute("/administration")({
  head: () => ({
    meta: [
      { title: "Partner Profile & Administration — LNF Pay" },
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
  title: "ADMINISTRATION",
  items: [
    { label: "Partner Profile", to: "/administration", hash: "#profile" },
    { label: "Users & Permissions", to: "/administration", hash: "#users" },
    { label: "Bank Accounts", to: "/administration", hash: "#bank-accounts" },
    { label: "Security", to: "/administration", hash: "#security" },
    { label: "Notification Preferences", to: "/administration", hash: "#notifications" },
    { label: "API & Integrations", to: "/administration", hash: "#integrations" },
    { label: "Audit Log", to: "/administration", hash: "#audit-log" },
    { label: "Settings", to: "/administration", hash: "#settings" },
  ],
};

const SECTIONS = [
  { id: "profile", label: "Partner Profile" },
  { id: "users", label: "Users & Permissions" },
  { id: "bank-accounts", label: "Bank Accounts" },
  { id: "security", label: "Security" },
  { id: "notifications", label: "Notification Preferences" },
  { id: "integrations", label: "API & Integrations" },
  { id: "audit-log", label: "Audit Log" },
  { id: "settings", label: "Settings" },
] as const;

type AdminSection = (typeof SECTIONS)[number]["id"];

const TABS: { id: AdminSection; label: string }[] = [
  { id: "profile", label: "Company Profile" },
  { id: "users", label: "Users & Permissions" },
  { id: "bank-accounts", label: "Bank Accounts" },
  { id: "security", label: "Security" },
  { id: "settings", label: "Settings" },
];

function Administration() {
  const { user, refreshUser, isLoading } = useApp();
  const navigate = useNavigate();
  const hash = useRouterState({ select: (state) => state.location.hash });
  const sectionId = hash.replace(/^#/, "");
  const selectedSection =
    SECTIONS.find((section) => section.id === sectionId)?.id ?? "profile";

  const [bankAccounts, setBankAccounts] = useState<any[]>(user?.bankAccounts || []);
  const [subAccounts, setSubAccounts] = useState<any[]>(user?.subAccounts || []);
  // ✅ خلي userData في state عشان يتحدث
  const [userData, setUserData] = useState<any>(user);

  // ✅ تحديث الـ state لما user يتغير
  useEffect(() => {
    setUserData(user);
    setBankAccounts(user?.bankAccounts || []);
    setSubAccounts(user?.subAccounts || []);
  }, [user]);

  const selectSection = (section: AdminSection) => {
    navigate({ to: "/administration", hash: `#${section}` });
  };

  const refreshBankAccounts = async () => {
    try {
      const refreshedUser = await refreshUser();

      // ✅ حدث userData
      if (refreshedUser) {
        setUserData(refreshedUser);
      }

      if (refreshedUser?.bankAccounts && Array.isArray(refreshedUser.bankAccounts)) {
        setBankAccounts(refreshedUser.bankAccounts);
      }

      return refreshedUser;
    } catch (error) {
      console.error("Error refreshing bank accounts:", error);
      return null;
    }
  };

  if (!user && isLoading) {
    return (
      <AppShell sidebar={SIDEBAR}>
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
          Loading company profile...
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell sidebar={SIDEBAR}>
      <div className="flex flex-wrap items-start gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            {SECTIONS.find((section) => section.id === selectedSection)?.label}
            <Info className="h-4 w-4 text-muted-foreground" />
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage your company administration.
          </p>
        </div>
      </div>

      <div className="mt-6 flex gap-6 border-b border-border/40">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => selectSection(tab.id)}
            className={`-mb-px border-b-2 pb-3 text-sm font-semibold ${
              selectedSection === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {selectedSection === "profile" && <ProfileTab userData={userData} />}
      {selectedSection === "users" && <UsersTab subAccounts={subAccounts} />}
      {selectedSection === "bank-accounts" && (
        <BankAccountsTab bankAccounts={bankAccounts} refreshUser={refreshBankAccounts} />
      )}
      {selectedSection === "settings" && (
        <SettingsTab userData={userData} refreshUser={refreshUser} />
      )}

      {selectedSection === "security" && (
        <div className="mt-6 surface-card p-6">
          <h2 className="font-semibold">Account Security</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Review security information or change your account password in Settings.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/security"
              className="rounded-lg bg-secondary px-4 py-2 text-sm font-semibold hover:bg-secondary/80"
            >
              View Security Information
            </Link>
            <button
              onClick={() => selectSection("settings")}
              className="rounded-lg bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
            >
              Change Password
            </button>
          </div>
        </div>
      )}

      {selectedSection === "notifications" && (
        <div className="mt-6 surface-card p-6">
          <h2 className="font-semibold">Notification Preferences</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account notifications are available from the bell icon in the top navigation.
            Preference controls are not configured for this account yet.
          </p>
        </div>
      )}

      {selectedSection === "integrations" && (
        <div className="mt-6 surface-card p-6">
          <h2 className="font-semibold">API &amp; Integrations</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            API integrations are not configured for this account. Contact support to discuss
            enabling an integration.
          </p>
          <Link
            to="/contact"
            className="mt-4 inline-flex rounded-lg bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
          >
            Contact Support
          </Link>
        </div>
      )}

      {selectedSection === "audit-log" && (
        <div className="mt-6 surface-card p-6">
          <h2 className="font-semibold">Audit Log</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Account audit events are not available yet. You can review your payment activity in
            Transactions.
          </p>
          <Link
            to="/transactions"
            className="mt-4 inline-flex rounded-lg bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
          >
            View Transactions
          </Link>
        </div>
      )}
    </AppShell>
  );
}
