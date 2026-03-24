"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { RequireAuth } from "../../../components/RequireAuth";
import { apiFetch } from "../../../lib/api";
import { clearAuth } from "../../../lib/auth";

type MySubscription = {
  subscription_id: number;
  flat_number: string;
  billing_month: string;
  amount: string;
  status: string;
};

type MySubscriptionsApiResponse = MySubscription[] | { success: boolean; data: MySubscription[] };

function monthKeyFromBillingMonth(iso: string): string | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;

  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`; // YYYY-MM
}

function labelForKey(key: string) {
  const [yy, mm] = key.split("-");
  const date = new Date(Number(yy), Number(mm) - 1, 1);
  return date.toLocaleString("en-IN", { month: "long", year: "numeric" });
}

export default function SubscriptionDetailPage() {
  const router = useRouter();
  const params = useParams<{ month: string }>();
  const key = params?.month;

  const [item, setItem] = useState<MySubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const title = useMemo(() => {
    if (key && /^\d{4}-\d{2}$/.test(key)) return labelForKey(key);
    return key ?? "Subscription";
  }, [key]);

  useEffect(() => {
    if (!key) return;

    let mounted = true;

    (async () => {
      try {
        const res = await apiFetch<MySubscriptionsApiResponse>("/subscriptions/my", { auth: true });

        const list: MySubscription[] = Array.isArray(res)
          ? res
          : Array.isArray(res.data)
            ? res.data
            : [];

        const found = list.find((s) => monthKeyFromBillingMonth(s.billing_month) === key) ?? null;

        if (mounted) setItem(found);
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          clearAuth();
          router.replace("/login");
          return;
        }
        if (mounted) setError(e?.message ?? "Failed to load subscription");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [key, router]);

  return (
    <RequireAuth requiredRole="resident">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900">Subscription Details</h1>
            <div className="text-sm text-zinc-800">{title}</div>
          </div>
          <Link href="/subscriptions" className="text-sm text-zinc-900 underline">
            Back
          </Link>
        </div>

        {loading && <div>Loading...</div>}
        {error && <div className="text-sm text-red-600">{error}</div>}

        {!loading && !error && !item && (
          <div className="rounded-lg border border-zinc-400 bg-white p-4 text-sm text-zinc-800">
            No record found for this month.
          </div>
        )}

        {!loading && !error && item && (
          <div className="rounded-lg border border-zinc-400 bg-white p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-md border border-zinc-300 p-3">
                <div className="text-zinc-700">Flat</div>
                <div className="font-medium text-zinc-900">{item.flat_number}</div>
              </div>
              <div className="rounded-md border border-zinc-300 p-3">
                <div className="text-zinc-700">Status</div>
                <div className="font-medium text-zinc-900">{item.status}</div>
              </div>
              <div className="rounded-md border border-zinc-300 p-3">
                <div className="text-zinc-700">Amount</div>
                <div className="font-medium text-zinc-900">
                  ₹{Number(item.amount).toLocaleString("en-IN")}
                </div>
              </div>
              <div className="rounded-md border border-zinc-300 p-3">
                <div className="text-zinc-700">Billing Month</div>
                <div className="font-medium text-zinc-900">
                  {new Date(item.billing_month).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="mt-4">
              {String(item.status).toUpperCase() === "PAID" ? null : (
                <Link
                  href={`/pay-now?subscription_id=${item.subscription_id}`}
                  className="inline-block px-3 py-2 rounded-md bg-zinc-900 text-white text-sm"
                >
                  Pay Now
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </RequireAuth>
  );
}