"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

export type ResidentDashboardResponse = {
  success: true;
  data: {
    total_due?: string;
    total_paid?: string;
    pending_amount?: string;
    overdue_count?: string;

    flat_number?: string;
    block?: string;
  };
};

export type NotificationItem = {
  notification_id: number;
  title: string;
  message: string;
  created_at: string;
};

export type NotificationsResponse =
  | NotificationItem[]
  | { success?: boolean; data?: NotificationItem[] };

export type MySubscription = {
  subscription_id: number;
  flat_number: string;
  billing_month: string; // "YYYY-MM-DD"
  amount: string;
  status: string;
};

export type MyReceipt = {
  receipt_id: number;
  receipt_number: string;
  subscription_id: number;
  billing_month: string;
  amount: string;
  payment_mode: string;
  payment_date: string;
};

export function monthKeyFromBillingMonth(iso: string): string | null {
  if (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso.slice(0, 7);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function parseDateSafe(s: string) {
  if (typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(`${s}T00:00:00Z`);
  return new Date(s);
}

export function formatMonthYear(iso: string) {
  const d = parseDateSafe(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", { month: "long", year: "numeric" });
}

export function toNumber(v: any) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function formatINR(amount: number) {
  return amount.toLocaleString("en-IN");
}

export function useResidentDashboardData() {
  const router = useRouter();

  const [data, setData] = useState<ResidentDashboardResponse["data"] | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mySubs, setMySubs] = useState<MySubscription[]>([]);
  const [myReceipts, setMyReceipts] = useState<MyReceipt[]>([]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const dash = await apiFetch<ResidentDashboardResponse>("/dashboard", { auth: true });
        if (mounted) setData(dash.data ?? null);

        const notiRes = await apiFetch<NotificationsResponse>("/notifications", { auth: true });
        const list = Array.isArray(notiRes) ? notiRes : Array.isArray(notiRes.data) ? notiRes.data : [];
        if (mounted) setNotifications(list);

        const subsRes = await apiFetch<MySubscription[] | { success: boolean; data: MySubscription[] }>(
          "/subscriptions/my",
          { auth: true }
        );
        const subsList = Array.isArray(subsRes) ? subsRes : Array.isArray(subsRes.data) ? subsRes.data : [];

        const recRes = await apiFetch<MyReceipt[] | { success: boolean; data: MyReceipt[] }>(
          "/receipts/my",
          { auth: true }
        );
        const recList = Array.isArray(recRes) ? recRes : Array.isArray(recRes.data) ? recRes.data : [];

        if (mounted) {
          setMySubs(subsList);
          setMyReceipts(recList);
        }
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          clearAuth();
          router.replace("/login");
          return;
        }
        if (mounted) setError(e?.message ?? "Failed to load dashboard");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [router]);

  const latest2Notifications = useMemo(() => {
    return [...notifications]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 2);
  }, [notifications]);

  const latest3Subs = useMemo(() => {
    return [...mySubs]
      .sort((a, b) => parseDateSafe(b.billing_month).getTime() - parseDateSafe(a.billing_month).getTime())
      .slice(0, 3);
  }, [mySubs]);

  const latest3Receipts = useMemo(() => {
    return [...myReceipts]
      .sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime())
      .slice(0, 3);
  }, [myReceipts]);

  const currentMonthSub = useMemo(() => {
    const now = new Date();
    const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    return mySubs.find((s) => monthKeyFromBillingMonth(s.billing_month) === currentKey) ?? null;
  }, [mySubs]);

  return {
    data,
    loading,
    error,
    latest2Notifications,
    latest3Subs,
    latest3Receipts,
    currentMonthSub,
  };
}