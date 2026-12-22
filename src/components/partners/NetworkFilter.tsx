import { useEffect, useRef, useState } from "react";
import { ChevronDown, Network as NetworkIcon } from "lucide-react";
import type { Network } from "@/services/network.service";
import { NetworkLogo } from "./NetworkLogo";

interface Props {
  networks: readonly Network[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
  /** النص لما مفيش اختيار */
  placeholder?: string;
  /** إظهار "All Networks" (للفلتر) — في التسجيل بنقفلها */
  allowAll?: boolean;
  align?: "left" | "right";
  /** يملا عرض الفورم */
  block?: boolean;
}

/** قائمة اختيار الشبكة باللوجو والاسم */
export function NetworkFilter({
  networks,
  selectedId,
  onSelect,
  placeholder = "All Networks",
  allowAll = true,
  align = "right",
  block = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const selected = networks.find((n) => n.id === selectedId) ?? null;

  const choose = (id: number | null) => {
    onSelect(id);
    setOpen(false);
  };

  const item = (active: boolean) =>
    `flex w-full items-center gap-2 rounded px-3 py-2 text-sm transition-colors ${
      active ? "bg-primary/10 text-primary" : "hover:bg-secondary"
    }`;

  return (
    <div className={`relative ${block ? "w-full" : ""}`} ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 rounded-lg px-3 text-sm transition-all ${
          block ? "h-11 w-full" : "h-10"
        } ${selectedId ? "bg-primary/12 text-primary" : "bg-secondary/70 hover:bg-secondary"}`}
      >
        {selected ? (
          <NetworkLogo network={selected} size="sm" />
        ) : (
          <NetworkIcon className="h-4 w-4 text-muted-foreground" />
        )}
        <span className={`truncate ${block ? "" : "max-w-[220px]"}`}>
          {selected?.name ?? placeholder}
        </span>
        <ChevronDown
          className={`ml-auto h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute ${align === "left" ? "left-0" : "right-0"} top-full z-50 mt-1 max-h-72 w-72 overflow-y-auto rounded-lg bg-card p-1 shadow-xl ring-1 ring-black/5`}
        >
          {allowAll && (
            <button
              type="button"
              role="option"
              aria-selected={!selectedId}
              onClick={() => choose(null)}
              className={item(!selectedId)}
            >
              <NetworkIcon className="h-4 w-4" />
              <span>All Networks</span>
            </button>
          )}
          {networks.map((network) => (
            <button
              type="button"
              role="option"
              aria-selected={selectedId === network.id}
              key={network.id}
              onClick={() => choose(network.id)}
              className={item(selectedId === network.id)}
            >
              <NetworkLogo network={network} size="sm" />
              <span className="flex-1 text-left">{network.name}</span>
            </button>
          ))}
          {networks.length === 0 && (
            <p className="px-3 py-2 text-sm text-muted-foreground">No networks yet</p>
          )}
        </div>
      )}
    </div>
  );
}
