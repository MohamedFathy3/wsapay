import { Loader2, Star, X } from "lucide-react";
import type { PartnerModel } from "@/models/partner.model";

interface Props {
  partners: readonly PartnerModel[];
  emptyMessage: string;
  isFavorite: (id: number) => boolean;
  pendingActionId: number | null;
  onToggle: (id: number, add: boolean) => void;
}

/** جدول شركاء بيستخدمه الـ "All Partners" والـ "Selected Payees" بنفس الشكل */
export function PartnersTable({
  partners,
  emptyMessage,
  isFavorite,
  pendingActionId,
  onToggle,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="mt-4 w-full text-sm">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b border-border/40 text-left">
            <th className="pb-2 font-medium">Company Name</th>
            <th className="pb-2 font-medium">Country</th>
            <th className="pb-2 font-medium">City</th>
            <th className="pb-2 font-medium">Status</th>
            <th className="pb-2 font-medium text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {partners.length > 0 ? (
            partners.map((p) => {
              const fav = isFavorite(p.id);
              const pending = pendingActionId === p.id;
              return (
                <tr key={p.id} className="border-b border-border/40 last:border-0">
                  <td className="py-3 pr-3 font-medium">{p.label}</td>
                  <td className="py-3 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      {p.countryFlag && (
                        <img
                          src={p.countryFlag}
                          alt={p.countryName}
                          className="h-4 w-6 rounded object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                      )}
                      <span>{p.countryName}</span>
                    </div>
                  </td>
                  <td className="py-3 text-muted-foreground">{p.locationText}</td>
                  <td className="py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${p.statusClasses}`}
                    >
                      {p.statusLabel}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => onToggle(p.id, !fav)}
                      disabled={pending}
                      className={`flex w-full items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                        fav
                          ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                          : "bg-primary/10 text-primary hover:bg-primary/20"
                      }`}
                    >
                      {pending ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : fav ? (
                        <>
                          <X className="h-3 w-3" /> Remove
                        </>
                      ) : (
                        <>
                          <Star className="h-3 w-3" /> Add
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={5} className="py-8 text-center text-muted-foreground">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
