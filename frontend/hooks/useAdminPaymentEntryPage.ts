"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

type FlatRow = {
  flat_id: number;
  flat_number: string;
  block: string | null;
  flat_type: string | null;
  occupancy_status: string | null;
};

type SubscriptionRow = {
  subscription_id: number;
  flat_number: string;
  billing_month: string; 
  amount: string;
  status: string; 
};

type CreatePaymentResponse = {
  success: boolean;
  payment?: {
    payment_id: number;
    subscription_id: number;
    amount: number;
    payment_mode: string;
    transaction_id: string;
    payment_date: string;
  };
  receipt?: {
    receipt_id: number;
    payment_id: number;
    receipt_number: string;
    generated_at?: string;
  };
  status?: string; 
  message?: string;
};

function monthKey(isoDate: string) {
  return String(isoDate ?? "").slice(0, 7);
}

function normalizeToMonthStart(isoDate: string) {

  const k = monthKey(isoDate);
  if (!k || k.length !== 7) return isoDate;
  return `${k}-01`;
}

function defaultMonthISO01() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function useAdminPaymentEntryPage() {
  const router = useRouter();

  const [flats, setFlats] = useState<FlatRow[]>([]);
  const [subs, setSubs] = useState<SubscriptionRow[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [flatId, setFlatId] = useState<number | "">("");
  const [month, setMonth] = useState<string>(defaultMonthISO01());

  const [paymentMode, setPaymentMode] = useState<string>("CASH");
  const [amount, setAmount] = useState<number>(0);
  const [transactionId, setTransactionId] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [success, setSuccess] = useState<{
    receipt_number: string;
    payment_id: number;
    status: string | null;
  } | null>(null);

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

      const [fl, sb] = await Promise.all([
        apiFetch<FlatRow[]>("/flats", { auth: true }),
        apiFetch<SubscriptionRow[]>("/subscriptions", { auth: true }),
      ]);

      setFlats(Array.isArray(fl) ? fl : []);
      setSubs(Array.isArray(sb) ? sb : []);
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setError(e?.message ?? "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const selectedFlat = useMemo(() => {
    if (!flatId) return null;
    return flats.find((f) => f.flat_id === flatId) ?? null;
  }, [flatId, flats]);

  const normalizedMonth = useMemo(() => normalizeToMonthStart(month), [month]);

  const selectedSubscription = useMemo(() => {
    if (!selectedFlat) return null;

    const mk = monthKey(normalizedMonth);
    return (
      subs.find(
        (s) =>
          String(s.flat_number) === String(selectedFlat.flat_number) &&
          monthKey(String(s.billing_month)) === mk
      ) ?? null
    );
  }, [subs, selectedFlat, normalizedMonth]);

  useEffect(() => {
    setActionError(null);
    setSuccess(null);

    if (!selectedSubscription) return;

    const subAmt = Number(selectedSubscription.amount ?? 0) || 0;
    if (!amount || amount <= 0) setAmount(subAmt);

  }, [selectedSubscription?.subscription_id]);

  async function submit() {
    setActionError(null);
    setSuccess(null);

    if (!flatId) {
      setActionError("Please select a flat.");
      return;
    }
    if (!normalizedMonth) {
      setActionError("Please select a month.");
      return;
    }
    if (!selectedSubscription) {
 
      setActionError("No subscription found for this flat and month. Please generate subscriptions from Monthly Records.");
      return;
    }
    if (!paymentMode) {
      setActionError("Please select payment mode.");
      return;
    }
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setActionError("Amount must be greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<CreatePaymentResponse>("/payments", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          subscription_id: selectedSubscription.subscription_id,
          payment_mode: paymentMode,
          amount: Number(amount),
          transaction_id: transactionId?.trim() ? transactionId.trim() : undefined,

          recorded_by_admin: 1,
        }),
      });

      if (!res?.success) {
        setActionError(res?.message ?? "Payment failed");
        return;
      }

      const receiptNo = res?.receipt?.receipt_number ?? "RECEIPT-GENERATED";
      const payId = res?.payment?.payment_id ?? 0;

      setSuccess({
        receipt_number: receiptNo,
        payment_id: payId,
        status: res?.status ?? null,
      });


      await load();
      setTransactionId("");
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setActionError(e?.message ?? "Failed to record payment");
    } finally {
      setSubmitting(false);
    }
  }

  return {
    loading,
    error,

    flats,
    subs,

    flatId,
    setFlatId,
    month,
    setMonth,

    paymentMode,
    setPaymentMode,
    amount,
    setAmount,
    transactionId,
    setTransactionId,

    selectedFlat,
    selectedSubscription,
    normalizedMonth,

    submitting,
    actionError,
    success,

    refresh: load,

    submit,
  };
}