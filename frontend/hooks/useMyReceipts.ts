"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

export type ReceiptItem = {
  receipt_id: number;
  receipt_number: string;
  flat_number: string;
  amount: string; 
  payment_date: string;
};

export function useMyReceipts() {
  const router = useRouter();

  const [receipts, setReceipts] = useState<ReceiptItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await apiFetch<ReceiptItem[]>("/receipts/my", { auth: true });
        const list = Array.isArray(res) ? res : [];
        if (mounted) setReceipts(list);
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          clearAuth();
          router.replace("/login");
          return;
        }
        if (mounted) setError(e?.message ?? "Failed to load receipts");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [router]);

  return { receipts, loading, error };
}