"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

export type AdminSubscriptionRow = {
  subscription_id: number;
  flat_number: string;
  billing_month: string; 
  amount: string;
  status: string;
};

export type FlatRow = {
  flat_id: number;
  flat_number: string;
  block: string | null;
  flat_type: string | null;
  occupancy_status: string | null;
};

export type PlanRow = {
  plan_id: number;
  flat_type: string;
  monthly_amount: string;
};

type SortKey = "billing_month" | "flat_number" | "amount" | "status";
type SortDir = "asc" | "desc";

function norm(v: any) {
  return String(v ?? "").trim().toLowerCase();
}

export function useAdminSubscriptions() {
  const router = useRouter();

  const [rows, setRows] = useState<AdminSubscriptionRow[]>([]);
  const [flats, setFlats] = useState<FlatRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("billing_month");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  function handleAuthError(e: any) {
    if (e?.status === 401 || e?.status === 403) {
      clearAuth();
      router.replace("/admin/login");
      return true;
    }
    return false;
  }

  async function loadAll() {
    try {
      setLoading(true);
      setError(null);

      const [subs, flatsRes, plansRes] = await Promise.all([
        apiFetch<AdminSubscriptionRow[]>("/subscriptions", { auth: true }),
        apiFetch<FlatRow[]>("/flats", { auth: true }),
        apiFetch<PlanRow[]>("/plans", { auth: true }),
      ]);

      setRows(Array.isArray(subs) ? subs : []);
      setFlats(Array.isArray(flatsRes) ? flatsRes : []);
      setPlans(Array.isArray(plansRes) ? plansRes : []);
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setError(e?.message ?? "Failed to load subscriptions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();

  }, []);

  const filteredSorted = useMemo(() => {
    const query = norm(q);

    const filtered = query
      ? rows.filter((r) => {
          const hay = [r.flat_number, r.billing_month, r.amount, r.status, String(r.subscription_id)]
            .map(norm)
            .join(" ");
          return hay.includes(query);
        })
      : rows;

    const dir = sortDir === "asc" ? 1 : -1;

    const sorted = [...filtered].sort((a, b) => {
      const av = norm((a as any)[sortKey]);
      const bv = norm((b as any)[sortKey]);

      if (sortKey === "amount") {
        const an = Number(av);
        const bn = Number(bv);
        if (Number.isFinite(an) && Number.isFinite(bn) && an !== bn) return (an - bn) * dir;
      }

      if (sortKey === "billing_month") {
        const ad = new Date(a.billing_month).getTime();
        const bd = new Date(b.billing_month).getTime();
        if (ad !== bd) return (ad - bd) * dir;
      }

      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });

    return sorted;
  }, [rows, q, sortKey, sortDir]);

  const total = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const paged = useMemo(() => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    const start = (safePage - 1) * pageSize;
    return filteredSorted.slice(start, start + pageSize);
  }, [filteredSorted, page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [q, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  async function generateForMonth(billing_month: string) {
    try {
      await apiFetch("/subscriptions/admin/generate-subscriptions", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ billing_month }),
      });
      await loadAll();
      return { ok: true as const };
    } catch (e: any) {
      if (handleAuthError(e)) return { ok: false as const, message: "Unauthorized" };
      return { ok: false as const, message: e?.message ?? "Failed to generate subscriptions" };
    }
  }

  async function createSubscription(input: {
    flat_id: number;
    plan_id: number;
    billing_month: string;
    amount: number;
  }) {
    try {
      await apiFetch("/subscriptions", {
        method: "POST",
        auth: true,
        body: JSON.stringify(input),
      });
      await loadAll();
      return { ok: true as const };
    } catch (e: any) {
      if (handleAuthError(e)) return { ok: false as const, message: "Unauthorized" };
      return { ok: false as const, message: e?.message ?? "Failed to create subscription" };
    }
  }

  async function updateSubscription(id: number, input: { amount: number; status: string }) {
    try {
      await apiFetch(`/subscriptions/${id}`, {
        method: "PUT",
        auth: true,
        body: JSON.stringify(input),
      });
      await loadAll();
      return { ok: true as const };
    } catch (e: any) {
      if (handleAuthError(e)) return { ok: false as const, message: "Unauthorized" };
      return { ok: false as const, message: e?.message ?? "Failed to update subscription" };
    }
  }

  async function markPaid(id: number) {
    try {
      await apiFetch(`/subscriptions/${id}/markPaid`, {
        method: "PUT",
        auth: true,
      });
      await loadAll();
      return { ok: true as const };
    } catch (e: any) {
      if (handleAuthError(e)) return { ok: false as const, message: "Unauthorized" };
      return { ok: false as const, message: e?.message ?? "Failed to mark as paid" };
    }
  }

  async function deleteSubscription(id: number) {
    try {
      await apiFetch(`/subscriptions/${id}`, {
        method: "DELETE",
        auth: true,
      });
      await loadAll();
      return { ok: true as const };
    } catch (e: any) {
      if (handleAuthError(e)) return { ok: false as const, message: "Unauthorized" };
      return { ok: false as const, message: e?.message ?? "Failed to delete subscription" };
    }
  }

  return {
    loading,
    error,

    rows,
    flats,
    plans,

    q,
    setQ,
    sortKey,
    sortDir,
    toggleSort,

    page,
    setPage,
    pageSize,
    total,
    totalPages,
    paged,
    filteredSorted,

    refresh: loadAll,

    generateForMonth,
    createSubscription,
    updateSubscription,
    markPaid,
    deleteSubscription,
  };
}