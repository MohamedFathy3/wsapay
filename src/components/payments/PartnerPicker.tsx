import { Loader2, Search, Star, X } from "lucide-react";
import type { PayablePartner } from "@/models/payable-partner.model";

interface Props {
  selectedPartner: PayablePartner | null;
  isPrefilled: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  partners: readonly PayablePartner[];
  favorites: readonly PayablePartner[];
  isFavorite: (id: number) => boolean;
  isSearching: boolean;
  onSelect: (partner: PayablePartner) => void;
  onClear: () => void;
}

/** اختيار الشريك: كارت لو متعبي، أو بحث + مفضلة + قائمة */
export function PartnerPicker({
  selectedPartner,
  isPrefilled,
  searchTerm,
  onSearchChange,
  partners,
  favorites,
  isFavorite,
  isSearching,
  onSelect,
  onClear,
}: Props) {
  return (
    <>
      {selectedPartner ? (
        <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {selectedPartner.initial}
          </span>
          <span className="flex-1 min-w-0">
            <span className="block font-medium truncate">
              {selectedPartner.label}
            </span>
            {selectedPartner.email ? (
              <span className="block text-xs text-muted-foreground truncate">
                {selectedPartner.email}
              </span>
            ) : isPrefilled ? (
              <span className="block text-xs text-muted-foreground">
                Selected from Payments page
              </span>
            ) : null}
            {/* ✅ عرض العملات اللي عند الشريك (من غير أرقام) */}
            {selectedPartner.currenciesText && (
              <span className="block text-xs text-muted-foreground mt-0.5">
                Currencies: {selectedPartner.currenciesText}
              </span>
            )}
          </span>
          <button
            onClick={onClear}
            className="shrink-0 flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-secondary"
          >
            <X className="h-3.5 w-3.5" /> Change
          </button>
        </div>
      ) : (
        <>
          {/* ✅ Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search partners by name or email..."
              className="h-11 w-full rounded-lg bg-secondary/70 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* ✅ Favorites */}
          {!searchTerm && favorites.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-muted-foreground mb-2">
                ⭐ Favorites
              </p>
              <div className="flex flex-wrap gap-2">
                {favorites.map((fav) => (
                  <button
                    key={fav.id}
                    onClick={() => onSelect(fav)}
                    className="flex items-center gap-2 rounded-lg border border-border/60 px-3 py-2 text-sm hover:bg-secondary transition-colors"
                  >
                    <Star className="h-3 w-3 text-warning fill-warning" />
                    {fav.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ✅ Partners List */}
          <div className="mt-3 max-h-48 overflow-y-auto space-y-1">
            {isSearching ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : partners.length > 0 ? (
              partners.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelect(p)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-secondary transition-colors"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {p.initial}
                  </span>
                  <span className="flex-1 text-left">
                    <span className="block font-medium">{p.label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {p.email}
                    </span>
                    {/* ✅ عرض العملات اللي عند الشريك (من غير أرقام) */}
                    {p.currenciesText && (
                      <span className="block text-xs text-muted-foreground">
                        Currencies: {p.currenciesText}
                      </span>
                    )}
                  </span>
                  {isFavorite(p.id) && (
                    <Star className="h-3 w-3 text-warning fill-warning" />
                  )}
                </button>
              ))
            ) : searchTerm ? (
              <p className="text-center py-4 text-sm text-muted-foreground">
                No partners found
              </p>
            ) : null}
          </div>
        </>
      )}
    </>
  );
}
