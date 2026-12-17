import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import type { Country } from "@/services/country.service";

interface Props {
  countries: readonly Country[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

/** قائمة اختيار الدولة مع بحث داخلي (React state بدل التلاعب بالـ DOM) */
export function CountryFilter({ countries, selectedId, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const selected = countries.find((c) => c.id === selectedId) ?? null;

  const visible = useMemo(() => {
    const query = term.trim().toLowerCase();
    return [...countries]
      .sort((a, b) =>
        a.id === selectedId
          ? -1
          : b.id === selectedId
            ? 1
            : a.name.localeCompare(b.name),
      )
      .filter(
        (c) => !query || `${c.name} ${c.code}`.toLowerCase().includes(query),
      );
  }, [countries, selectedId, term]);

  const choose = (id: number | null) => {
    onSelect(id);
    setOpen(false);
    setTerm("");
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex h-10 items-center gap-2 rounded-lg px-3 text-sm transition-all ${
          selectedId
            ? "bg-primary/12 text-primary"
            : "bg-secondary/70 hover:bg-secondary"
        }`}
      >
        {selected?.flag ? (
          <img
            src={selected.flag}
            alt="flag"
            className="h-4 w-6 rounded object-cover"
          />
        ) : (
          <Globe className="h-4 w-4 text-muted-foreground" />
        )}
        <span className="max-w-[120px] truncate">
          {selected?.name ?? "All Countries"}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 max-h-60 w-64 overflow-y-auto rounded-lg bg-card shadow-xl ring-1 ring-black/5">
          <div className="sticky top-0  bg-card p-2">
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search country..."
              className="h-8 w-full rounded bg-secondary/50 px-2 text-sm"
            />
          </div>
          <div className="p-1">
            <button
              onClick={() => choose(null)}
              className={`flex w-full items-center gap-2 rounded px-3 py-2 text-sm transition-colors ${
                !selectedId
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-secondary"
              }`}
            >
              <Globe className="h-4 w-4" />
              <span>All Countries</span>
            </button>
            {visible.map((country) => (
              <button
                key={country.id}
                onClick={() => choose(country.id)}
                className={`flex w-full items-center gap-2 rounded px-3 py-2 text-sm transition-colors ${
                  selectedId === country.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-secondary"
                }`}
              >
                <img
                  src={country.flag}
                  alt={country.name}
                  className="h-4 w-6 rounded object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
                <span className="flex-1 text-left">{country.name}</span>
                <span className="text-xs text-muted-foreground">
                  {country.code}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
