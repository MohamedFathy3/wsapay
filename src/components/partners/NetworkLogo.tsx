import { useState } from "react";
import type { Network } from "@/services/network.service";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

/** لوجو الشبكة، ولو مفيش لوجو (أو فشل تحميله) بنعرض أول حرفين من الاسم */
export function NetworkLogo({
  network,
  size = "md",
}: {
  network: Pick<Network, "name" | "logo">;
  size?: "sm" | "md";
}) {
  const [failed, setFailed] = useState(false);
  const box = size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs";

  if (network.logo && !failed) {
    return (
      <img
        src={network.logo}
        alt=""
        onError={() => setFailed(true)}
        className={`${box} shrink-0 rounded-md bg-card object-contain p-0.5 ring-1 ring-border`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`${box} grid shrink-0 place-items-center rounded-md bg-primary/10 font-bold text-primary`}
    >
      {initials(network.name)}
    </span>
  );
}

/** لوجو + اسم الشبكة */
export function NetworkTag({ network }: { network: Pick<Network, "name" | "logo"> | null }) {
  if (!network) return <span className="text-muted-foreground">—</span>;
  return (
    <span className="flex items-center gap-2">
      <NetworkLogo network={network} />
      <span>{network.name}</span>
    </span>
  );
}
