// src/lib/statement-pdf.ts
// كشف حساب بتصميم أبيض ثابت (مهما كان الموقع light أو dark)،
// بيتطبع من iframe مخفي فالناس تختار "Save as PDF".
import { LOGO_LIGHT } from "@/components/wsa/Logo";
import { Ledger, type LedgerEntry } from "@/models/ledger.model";

export interface StatementInput {
  companyName: string;
  memberId: string; // LNF-12
  userId: number | string;
  city?: string | undefined;
  country?: string | undefined;
  currency: string;
  /** الفترة المختارة؛ لو فاضية بناخد أول حركة لحد النهارده */
  from: Date | null;
  to: Date | null;
  opening: number;
  /** حركات الفترة (أي حالة)؛ المعلّقة بتتشال من الكشف */
  entries: readonly LedgerEntry[];
}

const NAVY = "#0b2236";
const TEAL = "#2aa198";
const TEAL_DARK = "#1f7f78";

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const day = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

const money = (n: number) => Ledger.format(n);

const ymd = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

/** "22 Dec 2026, 15:30 UTC+02:00" */
function generatedAt(d: Date): string {
  const offset = -d.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const hh = String(Math.floor(Math.abs(offset) / 60)).padStart(2, "0");
  const mm = String(Math.abs(offset) % 60).padStart(2, "0");
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${day(d)}, ${time} UTC${sign}${hh}:${mm}`;
}

const txId = (e: LedgerEntry) => `LNF-TX-${String(e.id).padStart(5, "0")}`;

/** العمود التاني: المرجع تحت رقم الحركة */
function subReference(e: LedgerEntry): string {
  if (e.kind === "bank_credit") return e.dto.description || "Bank credit";
  return e.invoiceNumber || e.reference;
}

/** العمود التالت: الشركة (بولد) والوصف تحتها */
function party(e: LedgerEntry): { title: string; note: string } {
  switch (e.kind) {
    case "bank_credit":
      return { title: "LNF confirmed funding", note: "Bank credit confirmed" };
    case "return":
      return { title: "LNF", note: "Funds returned to your bank" };
    case "sent":
      return { title: e.counterparty, note: "Payment sent" };
    case "received":
      return { title: e.counterparty, note: "Payment received" };
    default:
      return { title: e.counterparty, note: e.label };
  }
}

export function buildStatementHtml(input: StatementInput, now = new Date()): string {
  const posted = input.entries.filter((e) => e.isApproved);
  const credits = posted.reduce((sum, e) => sum + e.credit, 0);
  const debits = posted.reduce((sum, e) => sum + e.debit, 0);
  const closing = input.opening + credits - debits;

  const start = input.from ?? posted[0]?.date ?? now;
  const end = input.to ?? now;
  const period = `${day(start)} - ${day(end)}`;
  const reference = `ST-${input.userId}-${ymd(now)}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const location = [input.city, input.country].filter(Boolean).join(", ");
  const cur = esc(input.currency);
  const logo = `${window.location.origin}${LOGO_LIGHT}`;

  const rows = posted
    .map((e) => {
      const p = party(e);
      return `<tr>
        <td>${esc(e.formattedDate)}</td>
        <td><b>${esc(txId(e))}</b><small>${esc(subReference(e))}</small></td>
        <td><b>${esc(p.title)}</b><small>${esc(p.note)}</small></td>
        <td class="num">${e.debit ? money(e.debit) : '<span class="dash">—</span>'}</td>
        <td class="num credit">${e.credit ? money(e.credit) : '<span class="dash">—</span>'}</td>
        <td class="num"><b>${money(e.balance)}</b></td>
      </tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>LNF-statement-${cur}-${ymd(now)}</title>
<style>
  @page {
    size: A4;
    margin: 0 0 12mm;
    @bottom-left { content: "LNF Pay · ${cur} · ${esc(input.memberId)}"; font-family: Arial, sans-serif; font-size: 7.5pt; color: #8a95a1; margin-left: 36px; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font-family: Arial, sans-serif; font-size: 7.5pt; color: #8a95a1; margin-right: 36px; }
  }
  @page :first { margin-top: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #fff; color: #1c2733; }
  body { font-family: "Inter", "Segoe UI", Arial, sans-serif; font-size: 10.5pt;
         -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .head { background: ${NAVY}; color: #fff; padding: 22px 36px; display: flex;
          justify-content: space-between; align-items: center; border-bottom: 4px solid ${TEAL}; }
  .head img { height: 34px; }
  .head .right { text-align: right; }
  .head .kicker { font-size: 8pt; letter-spacing: .16em; text-transform: uppercase; opacity: .75; }
  .head .doc { font-size: 12pt; margin-top: 4px; }
  main { padding: 26px 36px 0; }
  .kicker2 { color: ${TEAL_DARK}; font-size: 8pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .title-row { display: flex; justify-content: space-between; align-items: flex-start; }
  h1 { font-size: 24pt; margin: 6px 0 4px; color: ${NAVY}; }
  .period { color: #5b6876; }
  .cur-box { border: 1px solid #d5dde5; border-radius: 6px; padding: 10px 22px; text-align: center; }
  .cur-box span { display: block; font-size: 7pt; letter-spacing: .14em; color: #6b7785; text-transform: uppercase; }
  .cur-box strong { font-size: 18pt; color: ${NAVY}; }
  hr { border: 0; border-top: 1px solid #e1e7ed; margin: 18px 0; }
  .meta { display: flex; justify-content: space-between; gap: 24px; }
  .meta h2 { font-size: 12.5pt; margin: 6px 0 6px; color: ${NAVY}; }
  .meta .muted { color: #5b6876; line-height: 1.6; }
  .meta dl { margin: 0; display: grid; grid-template-columns: auto auto; gap: 6px 28px; min-width: 300px; }
  .meta dt { color: #5b6876; }
  .meta dd { margin: 0; text-align: right; font-weight: 700; }
  .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px 0 22px; }
  .tile { border: 1px solid #d5dde5; border-radius: 6px; padding: 12px 14px; }
  .tile span { font-size: 8.5pt; color: #5b6876; }
  .tile strong { display: block; font-size: 16pt; margin: 6px 0 2px; color: ${NAVY}; }
  .tile small { font-size: 7.5pt; color: #6b7785; }
  .tile.credit strong { color: ${TEAL_DARK}; }
  .tile.closing { background: ${NAVY}; border-color: ${NAVY}; }
  .tile.closing span, .tile.closing small { color: #c9d6e2; }
  .tile.closing strong { color: #fff; }
  .activity { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; }
  .activity h3 { margin: 0; font-size: 13pt; color: ${NAVY}; }
  .activity span { font-size: 8.5pt; color: #6b7785; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; }
  thead th { background: #eef2f6; text-align: left; padding: 9px 10px; font-size: 8pt; color: #3b4856; }
  th.num, td.num { text-align: right; }
  td { padding: 9px 10px; border-bottom: 1px solid #e6ebf0; vertical-align: top; }
  td small { display: block; color: #6b7785; margin-top: 3px; font-size: 8pt; }
  td.credit { color: ${TEAL_DARK}; }
  .dash { color: #9aa5b1; }
  tr.opening td { background: #f6f8fa; color: #5b6876; }
  tr { page-break-inside: avoid; }
  tr.totals td { background: #e3f3f1; font-weight: 700; border-top: 2px solid ${TEAL}; }
  .recon { margin-top: 22px; border-left: 4px solid ${TEAL}; background: #f3f8f8; padding: 12px 16px; page-break-inside: avoid; }
  .recon span { font-size: 7.5pt; letter-spacing: .14em; color: #6b7785; text-transform: uppercase; }
  .recon p { margin: 6px 0 0; }
  .about { margin-top: 18px; font-size: 8.5pt; color: #5b6876; line-height: 1.5; page-break-inside: avoid; }
  .about strong { color: #1c2733; font-size: 9pt; }
  footer { display: flex; justify-content: space-between; font-size: 7.5pt; color: #8a95a1;
           padding: 14px 36px; margin-top: 20px; border-top: 1px solid #e1e7ed; }
  .empty { text-align: center; color: #6b7785; padding: 22px; }
</style>
</head>
<body>
  <header class="head">
    <img src="${esc(logo)}" alt="LNF Pay" />
    <div class="right">
      <div class="kicker">Member account services</div>
      <div class="doc">Account statement</div>
    </div>
  </header>
  <main>
    <div class="title-row">
      <div>
        <div class="kicker2">Account report / ${cur}</div>
        <h1>Account statement</h1>
        <div class="period">${esc(period)}</div>
      </div>
      <div class="cur-box"><span>Statement currency</span><strong>${cur}</strong></div>
    </div>
    <hr />
    <div class="meta">
      <div>
        <div class="kicker2">Prepared for</div>
        <h2>${esc(input.companyName)}</h2>
        <div class="muted">Member ID <b>${esc(input.memberId)}</b>${location ? `<br />${esc(location)}` : ""}</div>
      </div>
      <dl>
        <dt>Report reference</dt><dd>${esc(reference)}</dd>
        <dt>Generated</dt><dd>${esc(generatedAt(now))}</dd>
        <dt>Scope</dt><dd>All posted transactions</dd>
      </dl>
    </div>
    <hr />
    <div class="tiles">
      <div class="tile"><span>Opening balance</span><strong>${money(input.opening)}</strong><small>${cur}</small></div>
      <div class="tile credit"><span>Total credits</span><strong>${money(credits)}</strong><small>${cur}</small></div>
      <div class="tile"><span>Total debits</span><strong>${money(debits)}</strong><small>${cur}</small></div>
      <div class="tile closing"><span>Closing balance</span><strong>${money(closing)}</strong><small>${cur}</small></div>
    </div>
    <div class="activity">
      <h3>Transaction activity</h3>
      <span>${posted.length} posted transaction${posted.length === 1 ? "" : "s"} · ${cur}</span>
    </div>
    <table>
      <thead><tr>
        <th>Date</th><th>Transaction / reference</th><th>Company / description</th>
        <th class="num">Debit</th><th class="num">Credit</th><th class="num">Balance</th>
      </tr></thead>
      <tbody>
        <tr class="opening"><td colspan="5">Opening balance as at ${esc(day(start))}</td><td class="num">${money(input.opening)}</td></tr>
        ${rows || '<tr><td colspan="6" class="empty">No posted transactions in this period.</td></tr>'}
        <tr class="totals"><td colspan="3">Period totals</td>
          <td class="num">${money(debits)}</td><td class="num">${money(credits)}</td><td class="num">${money(closing)}</td></tr>
      </tbody>
    </table>
    <div class="recon">
      <span>Balance reconciliation</span>
      <p>${money(input.opening)} opening + ${money(credits)} credits − ${money(debits)} debits <b>= ${cur} ${money(closing)}</b></p>
    </div>
    <div class="about">
      <strong>About this statement</strong><br />
      Debits reduce your LNF Pay balance; credits increase it. This report shows posted ledger entries in ${cur} only.
      Pending transactions are excluded. An opening balance is the balance immediately before the reporting period.<br /><br />
      For an enquiry, contact LNF Pay support through your member portal and quote the transaction ID.
    </div>
  </main>
  <footer><span>LNF Pay · Member account statement</span><span>Private and confidential</span></footer>
</body>
</html>`;
}

/** بيطبع الكشف من iframe مخفي (بعد ما اللوجو يحمّل) */
export function printStatement(input: StatementInput): Promise<void> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win) {
      frame.remove();
      reject(new Error("Printing is not available in this browser."));
      return;
    }
    doc.open();
    doc.write(buildStatementHtml(input));
    doc.close();

    const cleanup = () => setTimeout(() => frame.remove(), 1000);
    const go = () => {
      win.focus();
      win.addEventListener("afterprint", cleanup, { once: true });
      win.print();
      setTimeout(cleanup, 60_000); // لو afterprint ماشتغلش
      resolve();
    };
    const img = doc.querySelector("img");
    if (img && !img.complete) {
      img.addEventListener("load", go, { once: true });
      img.addEventListener("error", go, { once: true });
    } else {
      setTimeout(go, 50);
    }
  });
}
