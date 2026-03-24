"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";
import { makeTxnId, toNumber } from "../lib/payNow";
import type { MySubscription } from "./usePayNowSubscriptions";

type CreatePaymentResponse =
  | {
      success: true;
      payment: {
        payment_id: number;
        subscription_id: number;
        payment_mode: string;
        amount: number | string;
        transaction_id: string;
        payment_date: string;
      };
      receipt: {
        payment_id: number;
        receipt_number: string;
      };
      status: "PAID" | "PENDING" | string;
    }
  | {
      success: false;
      message: string;
    };

export type PaymentMethod = "CARD" | "UPI" | "NETBANKING";

export function usePayNowPayment({
  selected,
  subscriptionId,
  refreshSubscriptions,
}: {
  selected: MySubscription | null;
  subscriptionId: string;
  refreshSubscriptions: () => Promise<void>;
}) {
  const router = useRouter();

  const [method, setMethod] = useState<PaymentMethod>("CARD");

  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardName, setCardName] = useState("");

  const [upiId, setUpiId] = useState("");
  const [bank, setBank] = useState("HDFC");

  const [paying, setPaying] = useState(false);
  const [payErr, setPayErr] = useState<string | null>(null);
  const [payOk, setPayOk] = useState<Extract<CreatePaymentResponse, { success: true }> | null>(null);

  useEffect(() => {
    setPayErr(null);
    setPayOk(null);
  }, [subscriptionId, method]);

  function validateMimicFields(): string | null {
    if (!selected) return "Please select a subscription.";

    if (method === "CARD") {
      const digits = cardNumber.replace(/\s+/g, "");
      if (digits.length < 12) return "Enter a valid card number.";
      if (!/^\d{2}\/\d{2}$/.test(cardExp)) return "Expiry must be MM/YY.";
      if (cardCvc.replace(/\D/g, "").length < 3) return "Enter a valid CVC.";
      if (!cardName.trim()) return "Enter cardholder name.";
    }

    if (method === "UPI") {
      if (!upiId.includes("@") || upiId.length < 6) return "Enter a valid UPI ID (e.g. name@bank).";
    }

    if (method === "NETBANKING") {
      if (!bank) return "Select a bank.";
    }

    return null;
  }

  async function onPay(e: React.FormEvent) {
    e.preventDefault();
    setPayErr(null);
    setPayOk(null);

    if (!selected) {
      setPayErr("Please select a pending month.");
      return;
    }

    const amount = toNumber(selected.amount);

    const payment_mode = method === "CARD" ? "CARD" : method === "UPI" ? "UPI" : "BANK_TRANSFER";
    const transaction_id =
      method === "CARD" ? makeTxnId("CARD") : method === "UPI" ? makeTxnId("UPI") : makeTxnId("NB");

    setPaying(true);
    try {
      const res = await apiFetch<CreatePaymentResponse>("/payments", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          subscription_id: selected.subscription_id,
          payment_mode,
          amount,
          transaction_id,
          recorded_by_admin: null,
        }),
      });

      if ("success" in res && res.success === false) {
        setPayErr(res.message || "Payment failed");
        return;
      }

      setPayOk(res as any);
      await refreshSubscriptions();
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
        router.replace("/login");
        return;
      }
      setPayErr(e?.message ?? "Payment failed");
    } finally {
      setPaying(false);
    }
  }

  return {
    method,
    setMethod,

    cardNumber,
    setCardNumber,
    cardExp,
    setCardExp,
    cardCvc,
    setCardCvc,
    cardName,
    setCardName,

    upiId,
    setUpiId,

    bank,
    setBank,

    paying,
    payErr,
    payOk,

    onPay,

    validateMimicFields,
  };
}