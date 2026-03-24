"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "../../../app/admin/subscriptions/page.module.css";
import type { AdminSubscriptionRow, FlatRow, PlanRow } from "../../../hooks/useAdminSubscriptions";

export function SubscriptionModal({
  open,
  mode,
  flats,
  plans,
  initial,
  onClose,
  onSubmit,
}: {
  open: boolean;
  mode: "add" | "edit";
  flats: FlatRow[];
  plans: PlanRow[];
  initial: AdminSubscriptionRow | null;

  onClose: () => void;
  onSubmit: (v: {
    flat_id?: number;
    plan_id?: number;
    billing_month?: string;
    amount: number;
    status?: string;
  }) => Promise<void>;
}) {
  const [flatId, setFlatId] = useState<number | "">("");
  const [planId, setPlanId] = useState<number | "">("");
  const [billingMonth, setBillingMonth] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [status, setStatus] = useState("PENDING");

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const defaultMonth = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}-01`;
  }, []);

  useEffect(() => {
    if (!open) return;

    setErr(null);
    setSaving(false);

    if (mode === "add") {
      setFlatId("");
      setPlanId("");
      setBillingMonth(defaultMonth);
      setAmount(0);
      setStatus("PENDING");
      return;
    }

    // edit: backend row doesn’t include flat_id/plan_id; we only allow amount/status edits
    setBillingMonth(initial?.billing_month ?? defaultMonth);
    setAmount(Number(initial?.amount ?? 0));
    setStatus(initial?.status ?? "PENDING");
  }, [open, mode, initial, defaultMonth]);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (mode === "add") {
      if (!flatId) return setErr("Flat is required.");
      if (!planId) return setErr("Plan is required.");
      if (!billingMonth) return setErr("Billing month is required.");
      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) return setErr("Amount must be > 0.");
    } else {
      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) return setErr("Amount must be > 0.");
      if (!status) return setErr("Status is required.");
    }

    setSaving(true);
    try {
      if (mode === "add") {
        await onSubmit({
          flat_id: Number(flatId),
          plan_id: Number(planId),
          billing_month: billingMonth,
          amount: Number(amount),
        });
      } else {
        await onSubmit({
          amount: Number(amount),
          status,
        });
      }
      onClose();
    } catch (e: any) {
      setErr(e?.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.modalOverlay} role="dialog" aria-modal="true">
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>{mode === "add" ? "Add subscription" : "Edit subscription"}</div>
          <button className={styles.secondaryBtn} type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className={styles.modalForm} onSubmit={submit}>
          {mode === "add" ? (
            <>
              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label>Flat</label>
                  <select value={flatId} onChange={(e) => setFlatId(e.target.value ? Number(e.target.value) : "")}>
                    <option value="">Select flat</option>
                    {flats.map((f) => (
                      <option key={f.flat_id} value={f.flat_id}>
                        {f.flat_number} {f.block ? `(${f.block})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label>Plan</label>
                  <select value={planId} onChange={(e) => setPlanId(e.target.value ? Number(e.target.value) : "")}>
                    <option value="">Select plan</option>
                    {plans.map((p) => (
                      <option key={p.plan_id} value={p.plan_id}>
                        {p.flat_type} — ₹{Number(p.monthly_amount ?? 0).toLocaleString("en-IN")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label>Billing month</label>
                  <input type="date" value={billingMonth} onChange={(e) => setBillingMonth(e.target.value)} />
                </div>

                <div className={styles.field}>
                  <label>Amount</label>
                  <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label>Amount</label>
                  <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                </div>

                <div className={styles.field}>
                  <label>Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {err && <div className={styles.error}>{err}</div>}

          <div className={styles.modalActions}>
            <button className={styles.primaryBtn} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}