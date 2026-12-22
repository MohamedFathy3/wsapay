import { useMemo } from "react";
import type { DailyPayments } from "@/hooks/useDashboard";
import type { LedgerEntry } from "@/models/ledger.model";

interface Props {
  entries: readonly LedgerEntry[]; // مرتبة تصاعديًا — لمنحنى الرصيد
  /** المرسل والمستلم يوم بيوم (من /dashboard/report) */
  payments: readonly DailyPayments[];
  currency: string;
  openingBalance: number;
}

const W = 560;
const H = 220;
const PAD = { l: 52, r: 16, t: 14, b: 30 };

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  return Math.ceil(v / pow) * pow;
}

/** شارت الأعمدة (المرسل/المستلم أسبوعيًا) + منحنى الرصيد — SVG بسيط بدون مكتبات */
export function ActivityCharts({ entries, payments, currency, openingBalance }: Props) {
  const weeks = useMemo(() => {
    const buckets = new Map<
      string,
      { label: string; sent: number; received: number }
    >();
    for (const p of payments) {
      if (p.sent === 0 && p.received === 0) continue;
      const d = p.date;
      const start = new Date(d);
      start.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // بداية الأسبوع (الإثنين)
      start.setHours(0, 0, 0, 0);
      const key = start.toISOString();
      const b = buckets.get(key) ?? {
        label: start.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
        }),
        sent: 0,
        received: 0,
      };
      b.sent += p.sent;
      b.received += p.received;
      buckets.set(key, b);
    }
    return [...buckets.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);
  }, [payments]);

  const points = useMemo(() => {
    const approved = entries.filter((e) => e.isApproved);
    return [
      { label: "Opening", value: openingBalance },
      ...approved.map((e) => ({
        label: e.date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
        }),
        value: e.balance,
      })),
    ];
  }, [entries, openingBalance]);

  const barMax = niceMax(
    Math.max(...weeks.flatMap((w) => [w.sent, w.received]), 0),
  );
  const lineMax = niceMax(Math.max(...points.map((p) => p.value), 0));
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const y = (v: number, max: number) => PAD.t + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  const step = points.length > 1 ? innerW / (points.length - 1) : innerW;
  const linePath = points
    .map((p, i) => `${i ? "L" : "M"}${PAD.l + i * step},${y(p.value, lineMax)}`)
    .join(" ");
  const areaPath = points.length
    ? `${linePath} L${PAD.l + (points.length - 1) * step},${PAD.t + innerH} L${PAD.l},${PAD.t + innerH} Z`
    : "";

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="calm-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            Payments sent &amp; received ({currency})
          </h2>
          <div className="flex gap-4 text-xs text-foreground/80">
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-sm bg-primary" /> Payments sent
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-sm bg-primary/30" /> Payments
              received
            </span>
          </div>
        </div>
        {weeks.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted-foreground">
            No payments between members in this period.
            <br />
            Deposits and withdrawals appear in the balance trend.
          </p>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mt-3 w-full"
            role="img"
            aria-label={`Weekly payments sent and received in ${currency}`}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={y(barMax * t, barMax)}
                  y2={y(barMax * t, barMax)}
                  className="stroke-border"
                />
                <text
                  x={PAD.l - 8}
                  y={y(barMax * t, barMax) + 4}
                  textAnchor="end"
                  className="fill-muted-foreground text-[10px]"
                >
                  {Math.round(barMax * t).toLocaleString("en-US")}
                </text>
              </g>
            ))}
            {weeks.map((w, i) => {
              const slot = innerW / weeks.length;
              const bw = Math.min(28, slot / 3);
              const cx = PAD.l + slot * i + slot / 2;
              return (
                <g key={w.label + i}>
                  <rect
                    x={cx - bw - 1}
                    y={y(w.sent, barMax)}
                    width={bw}
                    height={PAD.t + innerH - y(w.sent, barMax)}
                    rx={2}
                    className="fill-primary"
                  />
                  <rect
                    x={cx + 1}
                    y={y(w.received, barMax)}
                    width={bw}
                    height={PAD.t + innerH - y(w.received, barMax)}
                    rx={2}
                    className="fill-primary/30"
                  />
                  <text
                    x={cx}
                    y={H - 8}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[10px]"
                  >
                    {w.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </section>

      <section className="calm-card p-5">
        <h2 className="text-lg font-bold">{currency} balance trend</h2>
        {points.length < 2 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Not enough activity to draw a trend yet.
          </p>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mt-3 w-full"
            role="img"
            aria-label={`${currency} balance over time`}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={y(lineMax * t, lineMax)}
                  y2={y(lineMax * t, lineMax)}
                  className="stroke-border"
                />
                <text
                  x={PAD.l - 8}
                  y={y(lineMax * t, lineMax) + 4}
                  textAnchor="end"
                  className="fill-muted-foreground text-[10px]"
                >
                  {Math.round(lineMax * t).toLocaleString("en-US")}
                </text>
              </g>
            ))}
            <path d={areaPath} className="fill-primary/15" />
            <path
              d={linePath}
              fill="none"
              strokeWidth={2.5}
              className="stroke-primary"
            />
            {points.map((p, i) => (
              <circle
                key={i}
                cx={PAD.l + i * step}
                cy={y(p.value, lineMax)}
                r={4}
                strokeWidth={2}
                className="fill-card stroke-primary"
              />
            ))}
            {points.map((p, i) =>
              points.length <= 8 || i % Math.ceil(points.length / 6) === 0 ? (
                <text
                  key={`l${i}`}
                  x={PAD.l + i * step}
                  y={H - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px]"
                >
                  {p.label}
                </text>
              ) : null,
            )}
          </svg>
        )}
      </section>
    </div>
  );
}
