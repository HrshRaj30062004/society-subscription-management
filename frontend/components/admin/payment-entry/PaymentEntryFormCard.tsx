"use client";

import styles from "../../../app/admin/payment-entry/page.module.css";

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

export function PaymentEntryFormCard({
  flats,
  flatId,
  setFlatId,
  month,
  setMonth,
  selectedSubscription,

  paymentMode,
  setPaymentMode,
  amount,
  setAmount,
  transactionId,
  setTransactionId,

  submitting,
  onSubmit,

  actionError,
}: {
  flats: FlatRow[];
  flatId: number | "";
  setFlatId: (v: number | "") => void;

  month: string;
  setMonth: (v: string) => void;

  selectedSubscription: SubscriptionRow | null;

  paymentMode: string;
  setPaymentMode: (v: string) => void;

  amount: number;
  setAmount: (n: number) => void;

  transactionId: string;
  setTransactionId: (v: string) => void;

  submitting: boolean;
  onSubmit: () => void;

  actionError: string | null;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.grid2}>
        <div className={styles.field}>
          <label>Flat</label>
          <select value={flatId} onChange={(e) => setFlatId(e.target.value ? Number(e.target.value) : "")}>
            <option value="">Select flat</option>
            {flats.map((f) => (
              <option key={f.flat_id} value={f.flat_id}>
                {f.flat_number}
                {f.block ? ` (${f.block})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label>Billing month</label>
          <input type="date" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </div>

      <div className={styles.subInfo}>
        <div className={styles.meta}>
          Subscription:{" "}
          {selectedSubscription ? (
            <>
              <strong>#{selectedSubscription.subscription_id}</strong> • Amount ₹
              {Number(selectedSubscription.amount ?? 0).toLocaleString("en-IN")} •{" "}
              <span className={selectedSubscription.status === "PAID" ? styles.badgePaid : styles.badgePending}>
                {selectedSubscription.status}
              </span>
            </>
          ) : (
            <span className={styles.muted}>Not found for selected flat/month (generate it from Monthly Records).</span>
          )}
        </div>
      </div>

      <div className={styles.grid2} style={{ marginTop: 12 }}>
        <div className={styles.field}>
          <label>Payment mode</label>
          <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
            <option value="CASH">CASH</option>
            <option value="UPI">UPI</option>
            <option value="BANK_TRANSFER">BANK_TRANSFER</option>
            <option value="CHEQUE">CHEQUE</option>
          </select>
        </div>

        <div className={styles.field}>
          <label>Amount</label>
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        </div>
      </div>

      <div className={styles.field} style={{ marginTop: 12 }}>
        <label>Transaction ID (optional)</label>
        <input value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="e.g. UPI ref / bank txn id" />
      </div>

      {actionError && (
        <div className={styles.error} style={{ marginTop: 10 }}>
          {actionError}
        </div>
      )}

      <div className={styles.actionsRow}>
        <button className={styles.primaryBtn} type="button" onClick={onSubmit} disabled={submitting}>
          {submitting ? "Recording..." : "Record Payment"}
        </button>
      </div>
    </div>
  );
}