import { ArrowRight } from "lucide-react";

const STEPS = ["Enter Details", "Review & Confirm"] as const;

export function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-4 mb-8">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const active = current >= n;
        return (
          <div key={label} className="flex items-center gap-3">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                active
                  ? "gradient-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {n}
            </div>
            <span
              className={`text-sm font-medium ${active ? "text-foreground" : "text-muted-foreground"}`}
            >
              {label}
            </span>
            {n < STEPS.length && (
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        );
      })}
    </div>
  );
}
