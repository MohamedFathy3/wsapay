import { Link } from "@tanstack/react-router";
import { Ledger, type LedgerEntry } from "@/models/ledger.model";

interface Props {
  entries: readonly LedgerEntry[]; // الأحدث أولًا
  currency: string;
}

export function RecentActivity({ entries, currency }: Props) {
  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Recent activity</h2>
        <Link
          to="/transactions"
          className="text-sm font-semibold text-primary hover:underline"
        >
          View full statement
        </Link>
      </div>
      <div className="mt-3 overflow-x-auto calm-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary/70 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Activity</th>
              <th className="px-4 py-3 font-semibold">Reference</th>
              <th className="px-4 py-3 text-right font-semibold">
                Amount ({currency})
              </th>
              <th className="px-4 py-3 text-right font-semibold">
                Balance ({currency})
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.length > 0 ? (
              entries.map((e) => (
                <tr key={e.id} className="calm-row">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {e.formattedDate}
                  </td>
                  <td className="px-4 py-3">{e.label}</td>
                  <td className="px-4 py-3">{e.companyReference}</td>
                  <td
                    className={`px-4 py-3 text-right font-semibold ${e.isDebit ? "text-destructive" : "text-success"}`}
                  >
                    {e.isDebit ? "-" : "+"}
                    {Ledger.format(e.cents / 100)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {e.isApproved ? Ledger.format(e.balance) : "Pending"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  No activity yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
