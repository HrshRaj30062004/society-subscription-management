"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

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

export function useMySubscriptionsData() {
  const router = useRouter();

  const [subscriptions, setSubscriptions] = useState<MySubscription[]>([]);
  const [receipts, setReceipts] = useState<MyReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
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
          setSubscriptions(subsList);
          setReceipts(recList);
        }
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
  }, [router]);

  const receiptBySubscriptionId = useMemo(() => {
    const map: Record<number, MyReceipt[]> = {};
    receipts.forEach((receipt) => {
      if (!map[receipt.subscription_id]) {
        map[receipt.subscription_id] = [];
      }
      map[receipt.subscription_id].push(receipt);
    });
    return map;
  }, [receipts]);

  return {
    subscriptions,
    receiptBySubscriptionId,
    loading,
    error,
  };
}
