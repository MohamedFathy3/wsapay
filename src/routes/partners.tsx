import {
  createFileRoute,
  Link,
  redirect,
  useRouterState,
} from "@tanstack/react-router";
import { Info, Loader2, Plus, Search as SearchIcon } from "lucide-react";
import { AppShell } from "@/components/wsa/AppShell";
import { Pagination } from "@/components/wsa/Pagination";
import { CountryFilter } from "@/components/partners/CountryFilter";
import { NetworkFilter } from "@/components/partners/NetworkFilter";
import { PartnersTable } from "@/components/partners/PartnersTable";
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
  title: "Partners",
  items: [
    { label: "My partners", to: "/partners", hash: "#my-partners" },
    { label: "Find a member", to: "/partners", hash: "#find" },
  ],
};

const INPUT = "h-12 calm-input px-4 text-[15px]  ";

function Partners() {
  const hash = useRouterState({ select: (s) => s.location.hash });
  const isFind = hash.replace(/^#/, "") === "find";
  const p = usePartners();

  return (
    <AppShell sidebar={SIDEBAR}>
      <h1 className="-mt-1 mb-5 text-[34px] font-bold leading-tight tracking-tight text-brand-ink">
        {isFind ? "Find a registered member" : "My trading partners"}
      </h1>

      {isFind ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[280px] flex-1">
              <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={p.search}
                onChange={(e) => p.setSearch(e.target.value)}
                placeholder="Search company, member ID (LNF-12) or email"
                className={`${INPUT} w-full pl-12`}
              />
            </div>
            <NetworkFilter
              networks={p.networks}
              selectedId={p.selectedNetworkId}
              onSelect={p.setSelectedNetworkId}
            />
            <CountryFilter
              countries={p.countries}
              selectedId={p.selectedCountryId}
              onSelect={p.setSelectedCountryId}
            />
          </div>

          <div className="mt-5">
            {p.isLoading ? (
              <LoadingBlock />
            ) : (
              <>
                <PartnersTable
                  partners={p.partners}
                  emptyMessage={
                    p.hasFilters
                      ? "No members match your search"
                      : "No members available"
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
                  summary={`Showing ${p.partners.length} of ${p.totalItems} members`}
                />
              </>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[280px] max-w-xl flex-1">
              <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={p.searchFavorites}
                onChange={(e) => p.setSearchFavorites(e.target.value)}
                placeholder="Search company, member ID or network"
                className={`${INPUT} w-full pl-12`}
              />
            </div>
            <Link
              to="/partners"
              hash="find"
              className="ml-auto inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              <Plus className="h-5 w-5" /> Add trading partner
            </Link>
          </div>

          <div className="mt-5">
            {p.isLoadingFavorites ? (
              <LoadingBlock />
            ) : (
              <PartnersTable
                partners={p.filteredFavorites}
                emptyMessage={
                  p.searchFavorites
                    ? "No matching partners"
                    : "You have no trading partners yet"
                }
                isFavorite={() => true}
                pendingActionId={p.pendingActionId}
                onToggle={p.toggleFavorite}
              />
            )}
          </div>
        </>
      )}

      <div className="mt-6 flex items-center gap-3 calm-note px-5 py-3.5 text-sm">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        Payments can be made to active registered LNF Pay members saved in your
        partner list.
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
