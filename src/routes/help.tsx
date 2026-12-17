/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/wsa/AppShell";
import { HelpCircle, FileText, Mail, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help Center — LNF Pay" },
      {
        name: "description",
        content: "Find answers to frequently asked questions and support.",
      },
    ],
  }),
  component: HelpPage,
});

const SIDEBAR = {
  title: "HELP CENTER",
  items: [
    { label: "FAQ", to: "/help", hash: "#faq" },
    { label: "Getting Started", to: "/help", hash: "#getting-started" },
    { label: "Payments Guide", to: "/help", hash: "#payments" },
    { label: "Contact Us", to: "/contact" },
  ],
};

const FAQS = [
  {
    q: "How do I create an LNF Pay account?",
    a: "Use the Register page to submit your company details. Once your company status is approved you can sign in and start using your account.",
  },
  {
    q: "Where can I manage my company profile and users?",
    a: "Open Administration from the top menu. There you can view your company profile, users and permissions, bank accounts and settings.",
  },
  {
    q: "How do I add a bank account?",
    a: "Go to Administration > Bank Accounts and add your account details for the currency you need.",
  },
  {
    q: "How do I send a payment?",
    a: "Open Payments from the top menu and choose Send. Review the details before confirming.",
  },
  {
    q: "Where can I see the status of my transfers?",
    a: "Open Transactions from the top menu to review your payment activity and the status of each transfer.",
  },
  {
    q: "How can I contact support?",
    a: "Use the Contact Support page to send us a message. We aim to respond to all inquiries within 24 hours.",
  },
];

function HelpPage() {
  return (
    <AppShell sidebar={SIDEBAR}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Help Center</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Find answers to common questions and get the support you need.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div id="getting-started" className="surface-card scroll-mt-24 p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Getting Started</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                How to create your LNF Pay account
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                Setting up your company profile
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                Adding your first bank account
              </li>
            </ul>
          </div>

          <div id="payments" className="surface-card scroll-mt-24 p-6">
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Payments & Transfers</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                How to send a payment
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                Understanding transfer statuses
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                Withdrawing funds to your bank
              </li>
            </ul>
          </div>
        </div>

        <div id="faq" className="mt-6 surface-card scroll-mt-24 p-6">
          <h2 className="mb-4 text-xl font-semibold">
            Frequently Asked Questions
          </h2>
          <div className="">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                  {item.q}
                  <span className="ml-4 text-primary transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="mt-6 surface-card p-6 text-center">
          <p className="text-muted-foreground mb-4">
            Can't find what you're looking for?
          </p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-primary/10 px-6 py-3 text-sm font-semibold text-primary hover:bg-primary/20"
          >
            <Mail className="h-4 w-4" />
            Contact Support
          </a>
        </div>
      </div>
    </AppShell>
  );
}
