"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

type AdminDashboardData = {
  total_flats: string;
  total_collection: string;
  pending_amount: string;
  recent_payments: { amount: string; payment_date: string }[];

  // ✅ add this (backend now returns it)
  monthly_collection: MonthlyCollectionPoint[];
};

type AdminDashboardResponse = {
  success: boolean;
  data: AdminDashboardData;
};

type AdminReportsResponse = {
  success: true;
  data: {
    total_collection: string;
    pending_amount: string;
    payment_mode_breakdown: Record<string, string>;
  };
};

function toNumber(v: string | number | null | undefined) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function formatINR(amount: number) {
  return amount.toLocaleString("en-IN");
}

type MonthlyCollectionPoint = {
  month: string; // "Jan".."Dec"
  collection: string | number;
};

export function useAdminDashboard() {
  const router = useRouter();

  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const now = useMemo(() => new Date(), []);
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(now.getFullYear());

  const [reports, setReports] = useState<AdminReportsResponse["data"] | null>(null);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [reportsLoading, setReportsLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await apiFetch<AdminDashboardResponse>("/admin/dashboard", { auth: true });
        if (!mounted) return;
        setData(res.data);
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          clearAuth();
          router.replace("/admin/login");
          return;
        }
        if (mounted) setError(e?.message ?? "Failed to load admin dashboard");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [router]);

  async function loadReports() {
    setReports(null);
    setReportsError(null);
    setReportsLoading(true);

    try {
      const res = await apiFetch<AdminReportsResponse>(`/admin/reports?month=${month}&year=${year}`, { auth: true });
      setReports(res.data);
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
        router.replace("/admin/login");
        return;
      }
      setReportsError(e?.message ?? "Failed to load reports");
    } finally {
      setReportsLoading(false);
    }
  }

  function logout() {
    clearAuth();
    router.replace("/admin/login");
  }

  const kpis = useMemo(() => {
    return {
      totalFlats: toNumber(data?.total_flats),
      totalCollection: formatINR(toNumber(data?.total_collection)),
      pendingAmount: formatINR(toNumber(data?.pending_amount)),
    };
  }, [data]);

  return {
    data,
    loading,
    error,

    kpis,

    month,
    setMonth,
    year,
    setYear,

    reports,
    reportsLoading,
    reportsError,
    loadReports,

    logout,

    // small helpers used by UI
    formatINR,
    toNumber,
  };
}