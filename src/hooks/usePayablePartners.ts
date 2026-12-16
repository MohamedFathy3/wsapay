// src/hooks/usePayablePartners.ts
import { useEffect, useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { walletService } from "@/services/wallet.service";
import { PayablePartner } from "@/models/payable-partner.model";
import { useDebouncedValue } from "./useDebouncedValue";

/** 🪝 قائمة الشركاء (بحث) + المفضلة لصفحة الدفع */
export function usePayablePartners(searchTerm: string) {
  const debouncedSearch = useDebouncedValue(searchTerm.trim(), 300);

  const partnersQuery = useQuery({
    queryKey: ["payable-partners", debouncedSearch],
    queryFn: async () => {
      const response = await walletService.getAllMembers(1, debouncedSearch);
      return response.data ?? [];
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    queryFn: () => walletService.getFavorites(),
    staleTime: 30_000,
  });

  useEffect(() => {
    if (partnersQuery.isError) toast.error("Failed to load partners");
  }, [partnersQuery.isError, partnersQuery.errorUpdatedAt]);

  const partners = useMemo(
    () => PayablePartner.fromApiList(partnersQuery.data ?? []),
    [partnersQuery.data],
  );
  const favorites = useMemo(
    () => PayablePartner.fromApiList(favoritesQuery.data ?? []),
    [favoritesQuery.data],
  );

  return {
    partners,
    favorites,
    isSearching: partnersQuery.isFetching,
    isFavorite: (id: number) => favorites.some((f) => f.id === id),
  };
}
