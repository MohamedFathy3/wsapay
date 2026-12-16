import { Search, X } from "lucide-react";
import type { UseTransactionsResult } from "@/hooks/useTransactions";

const TYPE_OPTIONS = [
  { value: "", label: "All Types" },
  { value: "add", label: "Deposit" },
  { value: "withdraw", label: "Withdrawal" },
  { value: "transfer", label: "Transfer" },
];

const CURRENCY_OPTIONS = [
  { value: "", label: "All Currencies" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const USER_SEARCH_OPTIONS = [
  { value: "user_name", label: "User Name" },
  { value: "from_user_name", label: "From User" },
  { value: "to_user_name", label: "To User" },
];

const SELECT_CLASS = "h-10 rounded-lg bg-secondary/70 px-3 text-sm outline-none";

interface Option {
  value: string;
  label: string;
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={SELECT_CLASS}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

type Props = Pick<
  UseTransactionsResult,
  | "search"
  | "setSearch"
  | "searchField"
  | "setSearchField"
  | "type"
  | "setType"
  | "currency"
  | "setCurrency"
  | "status"
  | "setStatus"
  | "hasFilters"
  | "clearFilters"
>;

export function TransactionFiltersBar(props: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex min-w-64 flex-1 items-center gap-2 rounded-lg bg-secondary/70 px-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={props.search}
          onChange={(e) => props.setSearch(e.target.value)}
          placeholder="Search transactions..."
          className="h-10 w-full bg-transparent text-sm outline-none"
        />
      </div>

      <FilterSelect
        value={props.searchField}
        onChange={props.setSearchField}
        options={USER_SEARCH_OPTIONS}
      />
      <FilterSelect value={props.type} onChange={props.setType} options={TYPE_OPTIONS} />
      <FilterSelect value={props.currency} onChange={props.setCurrency} options={CURRENCY_OPTIONS} />
      <FilterSelect value={props.status} onChange={props.setStatus} options={STATUS_OPTIONS} />

      {props.hasFilters && (
        <button
          onClick={props.clearFilters}
          className="flex h-10 items-center gap-1 rounded-lg bg-destructive/10 px-3 text-sm font-semibold text-destructive hover:bg-destructive/20"
        >
          <X className="h-4 w-4" /> Clear
        </button>
      )}
    </div>
  );
}
