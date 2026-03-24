"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

export type MySubscription = {
  subscription_id: number;
  flat_number: string;
  billing_month: string;
  amount: string;
  status: "PAID" | "PENDING" | string;
};

type MySubscriptionsApiResponse = MySubscription[] | { success: boolean; data: MySubscription[] };

export function usePayNowSubscriptions(preselectedId: number | null) {
  const router = useRouter();

  const [subs, setSubs] = useState<MySubscription[]>([]);
  const [subscriptionId, setSubscriptionId] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pendingSubs = useMemo(() => {
    return subs.filter((s) => String(s.status).toUpperCase() !== "PAID");
  }, [subs]);

  const selected = useMemo(() => {
    const id = Number(subscriptionId);
    if (!id) return null;
    return pendingSubs.find((s) => s.subscription_id === id) ?? null;
  }, [pendingSubs, subscriptionId]);

  async function fetchSubsAndPickDefault() {
    const res = await apiFetch<MySubscriptionsApiResponse>("/subscriptions/my", { auth: true });

    const list: MySubscription[] = Array.isArray(res) ? res : Array.isArray(res.data) ? res.data : [];
    setSubs(list);

    const pending = list.filter((s) => String(s.status).toUpperCase() !== "PAID");

    const defaultId =
      (preselectedId && pending.some((s) => s.subscription_id === preselectedId) ? preselectedId : null) ??
      (pending[0]?.subscription_id ?? null);

    setSubscriptionId(defaultId ? String(defaultId) : "");
  }

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        if (!mounted) return;
        setLoading(true);
        setError(null);

        await fetchSubsAndPickDefault();
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          clearAuth();
          router.replace("/login");
          return;
        }
        if (mounted) setError(e?.message ?? "Failed to load subscriptions");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
    // important: when URL preselectedId changes, default selection should update too
  }, [router, preselectedId]);

  async function refresh() {
    try {
      await fetchSubsAndPickDefault();
    } catch (e: any) {
    }
  }

  return {
    subs,
    pendingSubs,
    subscriptionId,
    setSubscriptionId,
    selected,
    loading,
    error,
    refresh,
  };
}