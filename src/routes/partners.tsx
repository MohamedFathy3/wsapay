import { createFileRoute, redirect, useRouterState } from "@tanstack/react-router";
import { CheckCircle2, Info, Loader2, RefreshCw, Search as SearchIcon, X } from "lucide-react";
import { AppShell } from "@/components/wsa/AppShell";
import { Pagination } from "@/components/wsa/Pagination";
import { CountryFilter } from "@/components/partners/CountryFilter";
import { PartnersTable } from "@/components/partners/PartnersTable";
import { useApp } from "@/contexts/AppContext";
import { usePartners } from "@/hooks/usePartners";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { title: "Trading Partners — LNF Pay" },
      {
        name: "description",
        content:
          "Manage your LNF Pay trading partners and payees. Add partners from the LNF network to send payments.",
      },
      { property: "og:title", content: "Trading Partners — LNF Pay" },
      {
        property: "og:description",
        content: "Add or remove trading partners and payees in LNF Pay.",
      },
    ],
  }),
  beforeLoad: async () => {
    const { tokenService } = await import("@/services/token.service");
    const token = tokenService.getToken();
    // لو مفيش توكن، طير المستخدم للصفحة الرئيسية
    if (!token) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: Partners,
});

const SIDEBAR = {
  title: "PARTNERS",
  items: [
    { label: "Trading Partners", to: "/partners", hash: "#trading-partners" },
    { label: "My Payees", to: "/partners", hash: "#payees" },
    { label: "Add Trading Partner", to: "/partners", hash: "#add-partner" },
  ],
};

const SECTION_TITLES: Record<string, string> = {
  "trading-partners": "Trading Partners",
  payees: "My Payees",
  "add-partner": "Add Trading Partner",
};

const SEARCH_FIELDS = [
  { value: "search", label: "All Fields" },
  { value: "name", label: "Name" },
  { value: "displayName", label: "Display Name" },
  { value: "email", label: "Email" },
  { value: "email_company", label: "Company Email" },
  { value: "phone", label: "Phone" },
  { value: "city", label: "City" },
  { value: "state", label: "State" },
  { value: "status", label: "Status" },
];

function Partners() {
  const { user } = useApp();
  const hash = useRouterState({ select: (s) => s.location.hash });
  const key = hash.replace(/^#/, "");
  const section = key in SECTION_TITLES ? key : "trading-partners";
  const showPartners = section !== "payees";
  const showPayees = section !== "add-partner";
  const p = usePartners();

  return (
    <AppShell sidebar={SIDEBAR}>
      <div className="flex flex-wrap items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold">{SECTION_TITLES[section]}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your trading partners and payees. Add partners from the LNF network to your payee
            list to make payments.
          </p>
        </div>
        <div className="ml-auto flex gap-3">
          <button
            onClick={() => {
              p.refreshAll();
            }}
            className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          {p.hasFilters && (
            <button
              onClick={p.clearFilters}
              className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/20"
            >
              <X className="h-4 w-4" /> Clear Filters
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <p className="flex gap-2 rounded-xl bg-info-soft p-4 text-sm">
          <Info className="h-5 w-5 shrink-0 text-primary" />
          This section allows you to customize the list of LNF Pay participants with whom you do
          business. Once added to your list, the partner selected will remain on your list until you
          remove them. You will only be able to transfer funds to partners that you have placed on
          your Trading Partner list.
        </p>
        <div className="surface-card p-4 text-sm">
          <p className="font-semibold">Current Account Balance</p>
          {user?.balances && user.balances.length > 0 ? (
            user.balances.map((b) => (
              <p key={b.currency} className="mt-2 flex justify-between">
                <span>
                  {b.currency}{" "}
                  {parseFloat(b.balance).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
                <span className="font-semibold text-primary">Details</span>
              </p>
            ))
          ) : (
            <p className="mt-2 text-muted-foreground">No balances available</p>
          )}
        </div>
      </div>

      <div
        className={`mt-6 grid gap-6 ${section === "trading-partners" ? "xl:grid-cols-2" : ""}`}
      >
        {/* ✅ جميع الشركاء */}
        <div className={`surface-card p-6 ${showPartners ? "" : "hidden"}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">All Participating Partners List</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                For adding your payee(s) please click on below company name and click "Add Payee".
              </p>
            </div>
            <span className="text-sm text-muted-foreground">Total: {p.totalItems}</span>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={p.search}
                onChange={(e) => p.setSearch(e.target.value)}
                placeholder="Search partners..."
                className="h-10 w-full rounded-lg bg-secondary/70 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <select
              value={p.searchField}
              onChange={(e) => p.setSearchField(e.target.value)}
              className="h-10 rounded-lg bg-secondary/70 px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            >
              {SEARCH_FIELDS.map((field) => (
                <option key={field.value} value={field.value}>
                  {field.label}
                </option>
              ))}
            </select>
            <CountryFilter
              countries={p.countries}
              selectedId={p.selectedCountryId}
              onSelect={p.setSelectedCountryId}
            />
          </div>

          {p.isLoading ? (
            <LoadingBlock />
          ) : (
            <>
              <PartnersTable
                partners={p.partners}
                emptyMessage={
                  p.hasFilters ? "No partners found matching your filters" : "No partners available"
                }
                isFavorite={p.isFavorite}
                pendingActionId={p.pendingActionId}
                onToggle={p.toggleFavorite}
              />
              <Pagination
                variant="compact"
                page={p.page}
                totalPages={p.totalPages}
                onPageChange={p.goToPage}
                summary={`Showing ${p.partners.length} of ${p.totalItems} partners`}
              />
            </>
          )}
        </div>

        {/* ✅ المفضلة */}
        <div className={`surface-card p-6 ${showPayees ? "" : "hidden"}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Selected Payees</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                For removing your payee(s) please click on below company name and click "Remove
                Payee".
              </p>
            </div>
            <span className="text-sm text-muted-foreground">{p.favorites.length}</span>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={p.searchFavorites}
                onChange={(e) => p.setSearchFavorites(e.target.value)}
                placeholder="Search payees..."
                className="h-10 w-full rounded-lg bg-secondary/70 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {p.isLoadingFavorites ? (
            <LoadingBlock />
          ) : (
            <>
              <PartnersTable
                partners={p.filteredFavorites}
                emptyMessage={
                  p.searchFavorites ? "No matching payees found" : "No payees added yet"
                }
                isFavorite={() => true}
                pendingActionId={p.pendingActionId}
                onToggle={p.toggleFavorite}
              />
              <p className="mt-4 text-xs text-muted-foreground">
                Showing {p.filteredFavorites.length} of {p.favorites.length} payees
              </p>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 surface-card grid gap-3 p-6 text-sm md:grid-cols-2">
        <p className="md:col-span-2 font-semibold">Important Notes</p>
        {[
          "Partner to partner transfers within LNF Pay are processed immediately.",
          "Withdrawals above a certain amount may require additional verification.",
          "Withdrawals from your LNF Pay account will only be sent to the bank account that is set up in your Partner Profile.",
          "Need help? Please contact our support team.",
        ].map((n) => (
          <p key={n} className="flex gap-2 text-muted-foreground">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {n}
          </p>
        ))}
      </div>
    </AppShell>
  );
}

function LoadingBlock() {
  return (
    <div className="flex justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
