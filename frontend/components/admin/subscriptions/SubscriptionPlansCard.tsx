"use client";

import { useMemo, useState } from "react";
import { apiFetch } from "../../../lib/api";

type PlanLike = {
  plan_id?: number;
  id?: number;

  flat_type?: string;
  flatType?: string;

  effective_from?: string;
  effectiveFrom?: string;

  // common possible rate keys (backend may use any of these)
  monthly_rate?: number | string;
  monthlyRate?: number | string;
  monthly_amount?: number | string;
  monthlyAmount?: number | string;
  rate?: number | string;
  amount?: number | string;
  price?: number | string;
};

function toNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function getId(p: PlanLike) {
  return (p.plan_id ?? p.id) as number;
}

function getFlatType(p: PlanLike) {
  return (p.flat_type ?? p.flatType ?? "Unknown") as string;
}

function getEffectiveFrom(p: PlanLike) {
  const v = (p.effective_from ?? p.effectiveFrom ?? "") as string;
  return v ? String(v).slice(0, 10) : "-";
}

function getRate(p: PlanLike) {
  const candidates = [
    p.monthly_rate,
    p.monthlyRate,
    p.monthly_amount,
    p.monthlyAmount,
    p.rate,
    p.amount,
    p.price,
  ];

  for (const c of candidates) {
    const n = toNumber(c);
    if (n !== null) return n;
  }
  return 0;
}

function monthISO01(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function SubscriptionPlansCard({
  plans,
  onUpdated,
}: {
  plans: any[];
  onUpdated?: () => void;
}) {
  const normalized = useMemo(() => (Array.isArray(plans) ? (plans as PlanLike[]) : []), [plans]);

  // ✅ Create plan form state
  const [newFlatType, setNewFlatType] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newEffectiveFrom, setNewEffectiveFrom] = useState(monthISO01());

  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [rate, setRate] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function createPlan() {
    setErr(null);

    const ft = newFlatType.trim().toUpperCase();
    const amt = Number(newAmount);

    if (!ft) {
      setErr("Enter a flat type (e.g. 4BHK).");
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setErr("Enter a valid monthly amount.");
      return;
    }
    if (!newEffectiveFrom) {
      setErr("Select an effective date.");
      return;
    }

    setCreating(true);
    try {
      await apiFetch(`/plans`, {
        method: "POST",
        auth: "admin",
        body: JSON.stringify({
          flat_type: ft,
          monthly_amount: amt,
          effective_from: newEffectiveFrom,
        }),
      });

      setNewFlatType("");
      setNewAmount("");
      setNewEffectiveFrom(monthISO01());
      onUpdated?.();
    } catch (e: any) {
      setErr(e?.message ?? "Failed to create plan");
    } finally {
      setCreating(false);
    }
  }

  async function startEdit(p: PlanLike) {
    setErr(null);
    setEditingId(getId(p));
    setRate(String(getRate(p)));
  }

  function cancelEdit() {
    setErr(null);
    setEditingId(null);
    setRate("");
  }

  async function save(planId: number) {
    setErr(null);

    const next = Number(rate);
    if (!Number.isFinite(next) || next <= 0) {
      setErr("Enter a valid monthly rate.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch(`/plans/${planId}`, {
        method: "PUT",
        auth: "admin",
        body: JSON.stringify({ monthly_amount: next }),
      });

      cancelEdit();
      onUpdated?.();
    } catch (e: any) {
      setErr(e?.message ?? "Failed to update plan rate");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4">
      <div className="text-base font-semibold text-zinc-900">Subscription Plans</div>
      <div className="mt-1 text-sm text-zinc-600">
        Create plans for any flat type (e.g. <b>4BHK</b>) before generating monthly subscriptions.
      </div>

      {err && <div className="mt-3 text-sm font-medium text-red-600">{err}</div>}

      {/* ✅ Create Plan Form */}
      <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
        <div className="text-sm font-semibold text-zinc-800">Add new plan</div>

        <div className="mt-3 grid grid-cols-12 gap-3">
          <div className="col-span-12 sm:col-span-4">
            <label className="block text-xs font-semibold text-zinc-700">Flat type</label>
           <input
  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-zinc-700 focus:ring-4 focus:ring-zinc-900/5"
  value={newFlatType}
  onChange={(e) => setNewFlatType(e.target.value)}
  placeholder="e.g. 4BHK"
/>
          </div>

          <div className="col-span-12 sm:col-span-4">
            <label className="block text-xs font-semibold text-zinc-700">Monthly amount</label>
            <input
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-zinc-700 focus:ring-4 focus:ring-zinc-900/5"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="e.g. 3500"
              inputMode="numeric"
            />
          </div>

          <div className="col-span-12 sm:col-span-4">
            <label className="block text-xs font-semibold text-zinc-700">Effective from</label>
            <input
              type="date"
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-black outline-none focus:border-zinc-700 focus:ring-4 focus:ring-zinc-900/5"
              value={newEffectiveFrom}
              onChange={(e) => setNewEffectiveFrom(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            onClick={createPlan}
            disabled={creating}
            type="button"
          >
            {creating ? "Adding..." : "Add plan"}
          </button>
        </div>
      </div>

      {/* Existing plans table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200">
        <div className="grid grid-cols-12 bg-zinc-50 text-sm font-semibold text-zinc-800">
          <div className="col-span-5 p-3">Flat Type</div>
          <div className="col-span-3 p-3">Effective From</div>
          <div className="col-span-2 p-3 text-right">Rate / month</div>
          <div className="col-span-2 p-3 text-right">Action</div>
        </div>

        {normalized.length === 0 ? (
          <div className="p-3 text-sm text-zinc-700">No plans found.</div>
        ) : (
          normalized.map((p) => {
            const id = getId(p);
            const isEditing = editingId === id;

            return (
              <div key={id} className="grid grid-cols-12 border-t border-zinc-200 text-sm text-zinc-900">
                <div className="col-span-5 p-3">{getFlatType(p)}</div>

                <div className="col-span-3 p-3">{getEffectiveFrom(p)}</div>

                <div className="col-span-2 p-3 text-right">
                  {isEditing ? (
                    <input
                      className="w-24 rounded-lg border border-zinc-300 px-2 py-1 text-right outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/5"
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      inputMode="numeric"
                    />
                  ) : (
                    <>₹{getRate(p)}</>
                  )}
                </div>

                <div className="col-span-2 p-3 text-right">
                  {isEditing ? (
                    <div className="flex justify-end gap-2">
                      <button
                        className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-sm hover:bg-zinc-50"
                        onClick={cancelEdit}
                        disabled={saving}
                        type="button"
                      >
                        Cancel
                      </button>
                      <button
                        className="rounded-lg bg-zinc-900 px-2 py-1 text-sm text-white disabled:opacity-60"
                        onClick={() => save(id)}
                        disabled={saving}
                        type="button"
                      >
                        {saving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  ) : (
                    <button
                      className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-sm hover:bg-zinc-50"
                      onClick={() => startEdit(p)}
                      type="button"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}