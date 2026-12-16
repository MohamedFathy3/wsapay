import { Link } from "@tanstack/react-router";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  Send,
  Users,
} from "lucide-react";

const ACTIONS = [
  {
    icon: Send,
    title: "Pay a Partner",
    body: "Send payment to another LNF member.",
    cta: "Make Payment",
    to: "/payments/send",
  },
  {
    icon: ArrowDownToLine,
    title: "Deposit Funds",
    body: "Add funds to your LNF Pay account.",
    cta: "Deposit",
    to: "/payments/deposit",
  },
  {
    icon: ArrowUpFromLine,
    title: "Withdraw Funds",
    body: "Transfer available funds to your bank account.",
    cta: "Withdraw",
    to: "/payments/withdraw",
  },
  {
    icon: Users,
    title: "Manage Partners",
    body: "Add or remove companies from your partner list.",
    cta: "View Partners",
    to: "/partners",
  },
];

export function QuickActions() {
  return (
    <div className="surface-card p-6">
      <h2 className="font-semibold">Quick Actions</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        {ACTIONS.map(({ icon: Icon, title, body, cta, to }) => (
          <Link
            key={title}
            to={to}
            className="soft-tile hover-lift p-4 block transition-colors hover:bg-secondary/50"
          >
            <span className="icon-tile h-11 w-11">
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-semibold">{title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{body}</p>
            <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-primary">
              {cta} <ArrowRight className="h-3.5 w-3.5" />
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
