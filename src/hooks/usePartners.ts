// src/hooks/usePartners.ts
import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { partnerService } from "@/services/partner.service";
import { countryService, type Country } from "@/services/country.service";
import { PartnerModel } from "@/models/partner.model";
import { useDebouncedValue } from "./useDebouncedValue";
import { useNetworks } from "./useNetworks";
import { usePageForFilters } from "./usePageForFilters";

const PER_PAGE = 10;

/**
 * 🪝 كل منطق صفحة Partners: الشركاء، المفضلة، الدول، الفلاتر والـ pagination.
 */
export function usePartners() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [searchField, setSearchField] = useState("search");
  const [searchFavorites, setSearchFavorites] = useState("");
  const [selectedCountryId, setSelectedCountryId] = useState<number | null>(null);
  const [selectedNetworkId, setSelectedNetworkId] = useState<number | null>(null);
  const [pendingActionId, setPendingActionId] = useState<number | null>(null);

  const debouncedSearch = useDebouncedValue(search.trim(), 500);
  const [page, setPage] = usePageForFilters(
    JSON.stringify([debouncedSearch, searchField, selectedCountryId, selectedNetworkId, PER_PAGE]),
  );

  const countriesQuery = useQuery({
    queryKey: ["countries"],
    queryFn: () => countryService.getAllCountries(),
    staleTime: Infinity,
  });
  const countries: Country[] = countriesQuery.data ?? [];
  const networksQuery = useNetworks();

  const partnersQuery = useQuery({
    queryKey: [
      "partners",
      {
        page,
        search: debouncedSearch,
        field: searchField,
        countryId: selectedCountryId,
        networkId: selectedNetworkId,
        perPage: PER_PAGE,
      },
    ],
    queryFn: () => {
      const filters: Record<string, string | number> = {};
      if (debouncedSearch) filters[searchField] = debouncedSearch;
      if (selectedCountryId) filters["country_id"] = selectedCountryId;
      if (selectedNetworkId) filters["network_id"] = selectedNetworkId;
      return partnerService.getAllMembers({ filters, perPage: PER_PAGE, page });
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (partnersQuery.isError) toast.error("Failed to load partners");
  }, [partnersQuery.isError, partnersQuery.errorUpdatedAt]);

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    queryFn: () => partnerService.getFavorites(),
    staleTime: 30_000,
  });

  const partners = useMemo(
    () => PartnerModel.fromList(partnersQuery.data?.data ?? []),
    [partnersQuery.data],
  );
  const favorites = useMemo(
    () => PartnerModel.fromList(favoritesQuery.data ?? []),
    [favoritesQuery.data],
  );
  const filteredFavorites = useMemo(
    () => favorites.filter((p) => p.matches(searchFavorites)),
    [favorites, searchFavorites],
  );
  const favoriteIds = useMemo(() => new Set(favorites.map((p) => p.id)), [favorites]);

  const totalPages = partnersQuery.data?.meta.last_page ?? 1;
  const totalItems = partnersQuery.data?.meta.total ?? 0;
  const hasFilters = Boolean(search || selectedCountryId || selectedNetworkId);

  const selectedCountry = countries.find((c) => c.id === selectedCountryId) ?? null;

  const goToPage = (next: number) => {
    if (next >= 1 && next <= totalPages) setPage(next);
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCountryId(null);
    setSelectedNetworkId(null);
    setSearchField("search");
  };

  const refreshAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["partners"] }),
      queryClient.invalidateQueries({ queryKey: ["favorites"] }),
    ]);

  /** إضافة / إزالة من المفضلة — بعدها بنحدّث قائمة المفضلة بس */
  const toggleFavorite = async (partnerId: number, add: boolean) => {
    setPendingActionId(partnerId);
    try {
      const result = add
        ? await partnerService.addFavorite(partnerId)
        : await partnerService.removeFavorite(partnerId);
      if (result.success) {
        toast.success(result.message);
        await queryClient.invalidateQueries({ queryKey: ["favorites"] });
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error(add ? "Failed to add to favorites" : "Failed to remove from favorites");
    } finally {
      setPendingActionId(null);
    }
  };

  return {
    // partners
    partners,
    isLoading: partnersQuery.isLoading,
    page,
    totalPages,
    totalItems,
    goToPage,
    // favorites
    favorites,
    filteredFavorites,
    isLoadingFavorites: favoritesQuery.isLoading,
    isFavorite: (id: number) => favoriteIds.has(id),
    toggleFavorite,
    pendingActionId,
    // filters
    search,
    setSearch,
    searchField,
    setSearchField,
    searchFavorites,
    setSearchFavorites,
    countries,
    selectedCountryId,
    setSelectedCountryId,
    selectedCountry,
    networks: networksQuery.data ?? [],
    selectedNetworkId,
    setSelectedNetworkId,
    hasFilters,
    clearFilters,
    refreshAll,
  };
}

export type UsePartnersResult = ReturnType<typeof usePartners>;
