export function toNumber(v: any) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function formatINR(amount: number) {
  return amount.toLocaleString("en-IN");
}

export function monthLabelFromISO(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;

  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const firstDay = new Date(y, m, 1);

  return firstDay.toLocaleString("en-IN", { month: "long", year: "numeric" });
}

export function makeTxnId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
}