import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** compact: أيقونات بس + عدّاد على الشمال | full: أزرار Previous / Next */
  variant?: "compact" | "full";
  summary?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  variant = "full",
  summary,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  if (variant === "compact") {
    return (
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>{summary}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="rounded px-3 py-1 bg-secondary hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className="rounded px-3 py-1 bg-secondary hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="rounded-lg px-4 py-2 bg-secondary hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
      >
        <ChevronLeft className="h-4 w-4 inline" /> Previous
      </button>
      <span className="px-4 py-2 text-sm">
        Page {page} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="rounded-lg px-4 py-2 bg-secondary hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
      >
        Next <ChevronRight className="h-4 w-4 inline" />
      </button>
    </div>
  );
}
