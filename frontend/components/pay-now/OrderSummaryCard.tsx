"use client";

import styles from "../../app/pay-now/page.module.css";
import type { MySubscription } from "../../hooks/usePayNowSubscriptions";
import { formatINR, monthLabelFromISO, toNumber } from "../../lib/payNow";

export function OrderSummaryCard({
  pendingSubs,
  subscriptionId,
  setSubscriptionId,
  selected,
}: {
  pendingSubs: MySubscription[];
  subscriptionId: string;
  setSubscriptionId: (v: string) => void;
  selected: MySubscription | null;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.cardTitle}>Order summary</div>

      <div>
        <label className={styles.label}>Pending month</label>
        <select value={subscriptionId} onChange={(e) => setSubscriptionId(e.target.value)} className={styles.select}>
          <option value="">Select…</option>
          {pendingSubs.map((s) => (
            <option key={s.subscription_id} value={String(s.subscription_id)}>
              {monthLabelFromISO(s.billing_month)} — Flat {s.flat_number}
            </option>
          ))}
        </select>

        {pendingSubs.length === 0 && (
          <div className={styles.helpText} style={{ marginTop: 6 }}>
            No pending subscriptions.
          </div>
        )}
      </div>

      <div className={styles.summaryBox}>
        <div className={styles.summaryRow}>
          <span className={styles.summaryKey}>Amount</span>
          <span className={styles.summaryValue}>₹{formatINR(toNumber(selected?.amount))}</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryKey}>Status</span>
          <span className={styles.summaryValue}>{selected?.status ?? "-"}</span>
        </div>
      </div>

      <div className={styles.helpText}>
        Payment details are for UI mimic only. Card/UPI inputs are not sent to the backend.
      </div>
    </div>
  );
}