import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import type { User } from "@/types/auth.types";

export function PartnersCard({
  partners,
}: {
  partners: NonNullable<User["Partners"]>;
}) {
  return (
    <div className="surface-card p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Your Partners</h2>
        <Link to="/partners" className="text-sm font-semibold text-primary">
          View All
        </Link>
      </div>
      <div className="mt-4 space-y-3">
        {partners.length > 0 ? (
          partners.slice(0, 3).map((p) => (
            <div key={p.id} className="flex items-center gap-3 soft-tile p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full gradient-primary text-xs font-bold text-primary-foreground">
                {p.displayName?.[0] || p.name?.[0] || "P"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {p.displayName || p.name}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {p.email}
                </span>
              </span>
              {p.favorite && (
                <span
                  className="text-xs text-warning shrink-0"
                  title="Favorite"
                >
                  ⭐
                </span>
              )}
              <Link
                to="/payments/send"
                className="ml-auto shrink-0 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20"
              >
                Pay
              </Link>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No partners available
          </div>
        )}
      </div>
      <Link
        to="/partners"
        className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-semibold text-primary hover:text-primary/80"
      >
        <Plus className="h-4 w-4" /> Add Trading Partner
      </Link>
    </div>
  );
}
