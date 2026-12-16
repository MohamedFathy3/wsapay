export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "approved" || status === "Completed" || status === "completed"
      ? "bg-success-soft text-success"
      : status === "pending" || status === "Processing" || status === "processing"
        ? "bg-warning-soft text-warning"
        : status === "rejected" || status === "Rejected" || status === "cancelled"
          ? "bg-destructive/10 text-destructive"
          : "bg-secondary text-muted-foreground";
  const label =
    status === "approved"
      ? "Completed"
      : status === "pending"
        ? "Pending"
        : status === "rejected"
          ? "Rejected"
          : status;
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>;
}
