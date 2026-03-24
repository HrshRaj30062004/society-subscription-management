"use client";

import { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

type SubscriptionRow = {
  subscription_id: number;
  flat_number: string;
  billing_month: string;
  amount: string;
  status: string;
};

type PaymentRow = {
  payment_id: number;
  subscription_id?: number; 
  billing_month?: string; 
  amount?: number | string;
  payment_mode?: string;
  payment_date?: string;
  paid_amount?: number | string;
  mode?: string;
  created_at?: string;
  paid_at?: string;
};

type ReportMode = "monthly" | "yearly";

function todayYear() {
  return new Date().getFullYear();
}
function monthISO01(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}
function monthKey(isoDate: string) {
  return String(isoDate ?? "").slice(0, 7);
}
function yearKey(isoDate: string) {
  return Number(String(isoDate ?? "").slice(0, 4));
}
function toNumber(v: any) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function upperTrim(v: any) {
  return String(v ?? "").trim().toUpperCase();
}

function pickPaymentDate(p: PaymentRow) {
  return String(p.payment_date ?? p.created_at ?? p.paid_at ?? "");
}
function pickPaymentMode(p: PaymentRow) {
  return upperTrim(p.payment_mode ?? p.mode ?? "UNKNOWN");
}
function pickPaymentAmount(p: PaymentRow) {
  return toNumber(p.amount ?? p.paid_amount ?? 0);
}
function pickPaymentBillingMonth(p: PaymentRow, subsById: Map<number, any>) {
  if (p.billing_month) return String(p.billing_month);
  const sid = Number(p.subscription_id);
  if (Number.isFinite(sid)) {
    const sub = subsById.get(sid);
    if (sub?.billing_month) return String(sub.billing_month);
  }
  return pickPaymentDate(p);
}

function normalizeArray<T>(raw: any): T[] {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.payments)) return raw.payments;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

async function fetchAllPages<T>(path: string, auth = true, pageSize = 500): Promise<T[]> {
  const first = await apiFetch<any>(`${path}?page=1&limit=${pageSize}`, { auth });

  if (Array.isArray(first)) return first as T[];

  const total = Number(first?.total);
  const firstData = normalizeArray<T>(first);
  if (!Number.isFinite(total) || total <= firstData.length) return firstData;

  const out: T[] = [...firstData];
  const totalPages = Math.ceil(total / pageSize);

  for (let p = 2; p <= totalPages; p++) {
    const res = await apiFetch<any>(`${path}?page=${p}&limit=${pageSize}`, { auth });
    out.push(...normalizeArray<T>(res));
    if (out.length >= total) break;
  }

  return out;
}

export function useAdminReportsPage() {
  const router = useRouter();

  const [subscriptions, setSubscriptions] = useState<SubscriptionRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<ReportMode>("monthly");
  const [selectedMonth, setSelectedMonth] = useState<string>(monthISO01());
  const [selectedYear, setSelectedYear] = useState<number>(todayYear());

  function handleAuthError(e: any) {
    if (e?.status === 401 || e?.status === 403) {
      clearAuth();
      router.replace("/admin/login");
      return true;
    }
    return false;
  }

  async function load() {
    try {
      setLoading(true);
      setError(null);

      const [subsRaw, paysAll] = await Promise.all([
        apiFetch<any>("/subscriptions", { auth: true }),
        fetchAllPages<any>("/payments", true, 500),
      ]);

      setSubscriptions(normalizeArray(subsRaw));
      setPayments(paysAll);
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
        router.replace("/admin/login");
        return;
      }
      setError(e?.message ?? "Failed to load report data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const subsById = useMemo(() => {
    const m = new Map<number, any>();
    for (const s of subscriptions) m.set(Number((s as any).subscription_id), s);
    return m;
  }, [subscriptions]);

  const monthly = useMemo(() => {
    const mk = monthKey(selectedMonth);

    const monthSubs = subscriptions.filter((s) => monthKey((s as any).billing_month) === mk);
    const billed = monthSubs.reduce((sum, s) => sum + toNumber((s as any).amount), 0);

    const pendingSubs = monthSubs.filter((s) => upperTrim((s as any).status) !== "PAID");
    const pending = pendingSubs.reduce((sum, s) => sum + toNumber((s as any).amount), 0);

    const collected = Math.max(0, billed - pending);
 
    const monthPayments = (payments as PaymentRow[]).filter(
      (p) => monthKey(pickPaymentBillingMonth(p, subsById)) === mk
    );

    const byMode = monthPayments.reduce<Record<string, number>>((acc, p) => {
      const k = pickPaymentMode(p);
      acc[k] = (acc[k] ?? 0) + pickPaymentAmount(p);
      return acc;
    }, {});

    const paidCount = Math.max(0, monthSubs.length - pendingSubs.length);
    const paymentsCount = monthPayments.length > 0 ? monthPayments.length : paidCount;

    return {
      monthKey: mk,
      billed,
      pending,
      collected,

      paymentsCount,
      pendingCount: pendingSubs.length,
      byMode,

      monthPayments,
    };
  }, [subscriptions, payments, selectedMonth, subsById]);

  const yearly = useMemo(() => {
    const y = selectedYear;

    const yearSubs = subscriptions.filter((s) => yearKey((s as any).billing_month) === y);
    const billed = yearSubs.reduce((sum, s) => sum + toNumber((s as any).amount), 0);

    const pendingSubs = yearSubs.filter((s) => upperTrim((s as any).status) !== "PAID");
    const pending = pendingSubs.reduce((sum, s) => sum + toNumber((s as any).amount), 0);

    const collected = Math.max(0, billed - pending);

    const yearPayments = (payments as PaymentRow[]).filter(
      (p) => yearKey(pickPaymentBillingMonth(p, subsById)) === y
    );

    const byMode = yearPayments.reduce<Record<string, number>>((acc, p) => {
      const k = pickPaymentMode(p);
      acc[k] = (acc[k] ?? 0) + pickPaymentAmount(p);
      return acc;
    }, {});
 
    const byMonth = yearPayments.reduce<Record<string, number>>((acc, p) => {
      const mk = monthKey(pickPaymentBillingMonth(p, subsById));
      acc[mk] = (acc[mk] ?? 0) + pickPaymentAmount(p);
      return acc;
    }, {});

    const paidCount = Math.max(0, yearSubs.length - pendingSubs.length);
    const paymentsCount = yearPayments.length > 0 ? yearPayments.length : paidCount;

    return {
      year: y,
      billed,
      pending,
      collected,

      paymentsCount,
      pendingCount: pendingSubs.length,
      byMode,

      byMonth,
      yearPayments,
    };
  }, [subscriptions, payments, selectedYear, subsById]);

  function exportCSV() {
    const lines: string[] = [];
    const now = new Date().toISOString();

    if (mode === "monthly") {
      lines.push(["Report", "Monthly"].map(csvEscape).join(","));
      lines.push(["GeneratedAt", now].map(csvEscape).join(","));
      lines.push(["Month", monthly.monthKey].map(csvEscape).join(","));
      lines.push("");

      lines.push(["Billed", monthly.billed].map(csvEscape).join(","));
      lines.push(["Collected", monthly.collected].map(csvEscape).join(","));
      lines.push(["Pending", monthly.pending].map(csvEscape).join(","));
      lines.push(["PaymentsCount", monthly.paymentsCount].map(csvEscape).join(","));
      lines.push(["PendingCount", monthly.pendingCount].map(csvEscape).join(","));
      lines.push("");

      lines.push(["PaymentMode", "Collected"].map(csvEscape).join(","));
      Object.entries(monthly.byMode)
        .sort((a, b) => b[1] - a[1])
        .forEach(([k, v]) => lines.push([k, v].map(csvEscape).join(",")));

      lines.push("");
      lines.push(["Payments"].map(csvEscape).join(","));
      lines.push(["payment_id", "subscription_id", "payment_date", "payment_mode", "amount"].map(csvEscape).join(","));
    
      monthly.monthPayments.forEach((p: PaymentRow) => {
        lines.push(
          [
            p.payment_id,
            p.subscription_id ?? "",
            pickPaymentDate(p),
            pickPaymentMode(p),
            pickPaymentAmount(p),
          ].map(csvEscape).join(",")
        );
      });

      downloadText(`report-monthly-${monthly.monthKey}.csv`, lines.join("\n"), "text/csv;charset=utf-8");
      return;
    }
   
    lines.push(["Report", "Yearly"].map(csvEscape).join(","));
    lines.push(["GeneratedAt", now].map(csvEscape).join(","));
    lines.push(["Year", yearly.year].map(csvEscape).join(","));
    lines.push("");

    lines.push(["Billed", yearly.billed].map(csvEscape).join(","));
    lines.push(["Collected", yearly.collected].map(csvEscape).join(","));
    lines.push(["Pending", yearly.pending].map(csvEscape).join(","));
    lines.push(["PaymentsCount", yearly.paymentsCount].map(csvEscape).join(","));
    lines.push(["PendingCount", yearly.pendingCount].map(csvEscape).join(","));
    lines.push("");

    lines.push(["PaymentMode", "Collected"].map(csvEscape).join(","));
    Object.entries(yearly.byMode)
      .sort((a, b) => b[1] - a[1])
      .forEach(([k, v]) => lines.push([k, v].map(csvEscape).join(",")));

    lines.push("");
    lines.push(["Month", "Collected"].map(csvEscape).join(","));
    Object.entries(yearly.byMonth)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([k, v]) => lines.push([k, v].map(csvEscape).join(",")));

    downloadText(`report-yearly-${yearly.year}.csv`, lines.join("\n"), "text/csv;charset=utf-8");
  }

  function exportPDF() {
    const isMonthly = mode === "monthly";
    const data = isMonthly ? monthly : yearly;

    const doc = new jsPDF();
    let y = 16;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Reports", 14, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(
      isMonthly ? `Mode: Monthly | Month: ${selectedMonth}` : `Mode: Yearly | Year: ${selectedYear}`,
      14,
      y,
    );
    y += 10;

    doc.setFont("helvetica", "bold");
    doc.text("Summary", 14, y);
    y += 7;

    doc.setFont("helvetica", "normal");
    const summaryLines = [
      `Billed: ${data.billed}`,
      `Collected: ${data.collected}`,
      `Pending: ${data.pending}`,
      `Payments Count: ${data.paymentsCount}`,
      `Pending Count: ${data.pendingCount}`,
    ];
    for (const line of summaryLines) {
      doc.text(line, 14, y);
      y += 6;
    }

    y += 4;
    doc.setFont("helvetica", "bold");
    doc.text("Breakdown by Payment Mode", 14, y);
    y += 7;

    doc.setFont("helvetica", "normal");
    const modeRows = Object.entries(data.byMode ?? {}).sort((a, b) => b[1] - a[1]);
    if (modeRows.length === 0) {
      doc.text("-", 14, y);
      y += 6;
    } else {
      for (const [k, v] of modeRows) {
        doc.text(`${k}: ${v}`, 14, y);
        y += 6;
        if (y > 280) {
          doc.addPage();
          y = 16;
        }
      }
    }

    if (!isMonthly && yearly.byMonth) {
      y += 4;
      doc.setFont("helvetica", "bold");
      doc.text("Breakdown by Month", 14, y);
      y += 7;

      doc.setFont("helvetica", "normal");
      const monthRows = Object.entries(yearly.byMonth).sort((a, b) => a[0].localeCompare(b[0]));
      for (const [k, v] of monthRows) {
        doc.text(`${k}: ${v}`, 14, y);
        y += 6;
        if (y > 280) {
          doc.addPage();
          y = 16;
        }
      }
    }

    const filename = isMonthly
      ? `reports_monthly_${selectedMonth}.pdf`
      : `reports_yearly_${selectedYear}.pdf`;

    doc.save(filename);
  }

  return {
    loading,
    error,
    refresh: load,

    mode,
    setMode,
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,

    monthly,
    yearly,

    exportCSV,
    exportPDF,
  };
}

function csvEscape(v: any) {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

function downloadText(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}

function paymentBillingMonthKey(p: any) {
  const iso = String(p?.billing_month ?? p?.payment_date ?? "");
  return iso.slice(0, 7);
}