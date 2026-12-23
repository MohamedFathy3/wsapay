import { Link } from "@tanstack/react-router";
import { Info, MessageCircle, Plus } from "lucide-react";
import type { User } from "@/types/auth.types";
import { CurrenciesSection } from "./CurrenciesSection";
import { NetworkSection } from "./NetworkSection";

const FIELD_ROW = "grid grid-cols-[150px_1fr] gap-3 py-1.5 text-[15px]";

interface SubAccount {
  id?: number | string;
  name?: string;
  displayName?: string;
  email?: string;
  status?: string;
}

export function UsersTable({ users }: { users: SubAccount[] }) {
  return (
    <div className="overflow-x-auto calm-card">
      <table className="w-full text-[15px]">
        <thead className="bg-secondary/70 text-left">
          <tr>
            <th className="px-5 py-3 font-semibold">Name</th>
            <th className="px-5 py-3 font-semibold">Email</th>
            <th className="px-5 py-3 font-semibold">Role</th>
            <th className="px-5 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((u, i) => (
              <tr key={u.id ?? i} className="calm-row">
                <td className="px-5 py-3">{u.displayName || u.name || "—"}</td>
                <td className="px-5 py-3">{u.email ?? "—"}</td>
                <td className="px-5 py-3">Authorised user</td>
                <td className="px-5 py-3">
                  <span className="rounded bg-success-soft px-3 py-1 text-sm font-semibold text-success">
                    Active
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={4}
                className="px-5 py-8 text-center text-muted-foreground"
              >
                No additional users yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function CompanyTab({ userData }: { userData: User | null }) {
  const name = userData?.displayName || userData?.name || "—";
  const location =
    [userData?.city, userData?.country?.name].filter(Boolean).join(", ") || "—";
  const address =
    [userData?.address_one, userData?.address_two].filter(Boolean).join(", ") ||
    "—";
  const currencies =
    (userData?.balances ?? []).map((b) => b.currency).join(", ") || "—";
  const subAccounts = (userData?.subAccounts ?? []) as SubAccount[];
  const status = userData?.status ? String(userData.status) : "Active";

  return (
    <div className="mt-5 space-y-5">
      <section className="calm-card p-6">
        <h2 className="text-2xl font-bold">Company information</h2>
        <div className="mt-4 grid gap-x-10 md:grid-cols-2">
          <div>
            <div className={FIELD_ROW}>
              <span className="font-semibold text-foreground/70">
                Company name
              </span>
              <span>{name}</span>
            </div>
            <div className={FIELD_ROW}>
              <span className="font-semibold text-foreground/70">
                Member ID
              </span>
              <span>{userData ? `LNF-${userData.id}` : "—"}</span>
            </div>
          </div>
          <div className="md:border-l md:border-border md:pl-10">
            <div className={FIELD_ROW}>
              <span className="font-semibold text-foreground/70">Location</span>
              <span>{location}</span>
            </div>
            <div className={FIELD_ROW}>
              <span className="font-semibold text-foreground/70">
                Contact email
              </span>
              <span>{userData?.email_company || userData?.email || "—"}</span>
            </div>
            <div className={FIELD_ROW}>
              <span className="font-semibold text-foreground/70">Address</span>
              <span>{address}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 font-medium text-primary underline"
          >
            <MessageCircle className="h-5 w-5" /> Contact support to update
            company details
          </Link>
        </div>
      </section>

      <NetworkSection />

      <CurrenciesSection />

      <section className="calm-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Authorised users</h2>
          <Link
            to="/administration"
            hash="users"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-5 w-5" /> Add user
          </Link>
        </div>
        <div className="mt-4">
          <UsersTable users={subAccounts} />
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-primary/5 px-5 py-3 text-sm">
          <Info className="h-5 w-5 shrink-0 text-primary" /> User access follows
          the permissions assigned to each user.
        </div>
      </section>

      <section className="calm-card p-6">
        <h2 className="text-2xl font-bold">Account status</h2>
        <div className="mt-3 grid gap-x-10 md:grid-cols-2">
          <div className={FIELD_ROW}>
            <span className="font-semibold text-foreground/70">
              Account status
            </span>
            <span>
              <span className="rounded bg-success-soft px-3 py-1 text-sm font-semibold capitalize text-success">
                {status}
              </span>
            </span>
          </div>
          <div className={`${FIELD_ROW} md:pl-10`}>
            <span className="font-semibold text-foreground/70">Currencies</span>
            <span>{currencies}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
