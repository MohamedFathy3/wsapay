import { CheckCircle2, Download, Send, Users } from "lucide-react";
import { Ledger, type LedgerSummary } from "@/models/ledger.model";

export function StatTiles({
  summary,
  currency,
}: {
  summary: LedgerSummary;
  currency: string;
}) {
  const tiles = [
    {
      icon: Send,
      label: "Payments sent",
      value: `${currency} ${Ledger.format(summary.sent)}`,
    },
    {
      icon: Download,
      label: "Payments received",
      value: `${currency} ${Ledger.format(summary.received)}`,
    },
    {
      icon: CheckCircle2,
      label: "Completed payments",
      value: String(summary.completedPayments),
    },
    {
      icon: Users,
      label: "Active trading partners",
      value: String(summary.partners),
    },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-center gap-4 calm-card px-5 py-4"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-foreground/80">{label}</p>
            <p className="mt-0.5 text-xl font-bold">{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
