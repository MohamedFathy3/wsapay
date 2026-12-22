import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import type { PartnerModel } from "@/models/partner.model";
import { NetworkTag } from "./NetworkLogo";

interface Props {
  partners: readonly PartnerModel[];
  emptyMessage: string;
  isFavorite: (id: number) => boolean;
  pendingActionId: number | null;
  onToggle: (id: number, add: boolean) => void;
}

const BTN =
  "inline-flex h-10 min-w-[74px] items-center justify-center rounded-md px-4 text-sm font-semibold disabled:opacity-50";

/** جدول الشركاء: الشركة / الشبكة / الموقع / Member ID / الحالة / (Pay + Remove أو Add) */
export function PartnersTable({
  partners,
  emptyMessage,
  isFavorite,
  pendingActionId,
  onToggle,
}: Props) {
  return (
    <div className="overflow-x-auto calm-card">
      <table className="w-full text-[15px]">
        <thead className="bg-secondary/70 text-left">
          <tr>
            <th className="px-5 py-3.5 font-semibold">Company</th>
            <th className="px-5 py-3.5 font-semibold">Network</th>
            <th className="px-5 py-3.5 font-semibold">Location</th>
            <th className="px-5 py-3.5 font-semibold">Member ID</th>
            <th className="px-5 py-3.5 font-semibold">Status</th>
            <th className="px-5 py-3.5 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {partners.length > 0 ? (
            partners.map((p) => {
              const fav = isFavorite(p.id);
              const pending = pendingActionId === p.id;
              return (
                <tr key={p.id} className="calm-row">
                  <td className="px-5 py-4 font-medium">{p.label}</td>
                  <td className="px-5 py-4">
                    <NetworkTag network={p.network} />
                  </td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2">
                      {p.countryFlag && (
                        <img
                          src={p.countryFlag}
                          alt=""
                          className="h-4 w-6 rounded-sm object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      )}
                      {p.countryName}
                    </span>
                  </td>
                  <td className="px-5 py-4">{p.memberId}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded px-3 py-1 text-sm font-semibold ${p.statusClasses}`}
                    >
                      {p.statusLabel}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {fav &&
                        (p.isApproved ? (
                          <Link
                            to="/payments/send"
                            search={{ partnerId: p.id, partnerName: p.label }}
                            className={`${BTN} bg-primary text-primary-foreground hover:bg-primary/90`}
                          >
                            Pay
                          </Link>
                        ) : (
                          <span
                            title="Inactive companies cannot receive payments"
                            className={`${BTN} cursor-not-allowed bg-secondary text-muted-foreground`}
                          >
                            Pay
                          </span>
                        ))}
                      <button
                        onClick={() => onToggle(p.id, !fav)}
                        disabled={pending}
                        className={`${BTN} calm-btn-soft`}
                      >
                        {pending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : fav ? (
                          "Remove"
                        ) : (
                          "Add"
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={6}
                className="px-5 py-12 text-center text-muted-foreground"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
