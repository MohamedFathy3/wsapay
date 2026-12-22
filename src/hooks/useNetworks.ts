// src/hooks/useNetworks.ts
import { useQuery } from "@tanstack/react-query";
import { networkService } from "@/services/network.service";

/** 🪝 الشبكات — بتتجاب مرة واحدة وتتخزن 5 دقايق */
export function useNetworks() {
  return useQuery({
    queryKey: ["networks"],
    queryFn: () => networkService.getNetworks(),
    staleTime: 5 * 60_000,
  });
}
