"use client";

import styles from "../../../app/admin/subscriptions/page.module.css";

export function SubscriptionsToolbarCard({
  query,
  onQueryChange,
  billingMonth,
  onBillingMonthChange,
  onGenerate,
  generating,
  actionError,
}: {
  query: string;
  onQueryChange: (v: string) => void;
  total: number;
  page: number;
  pageSize: number;

  billingMonth: string;
  onBillingMonthChange: (v: string) => void;
  onGenerate: () => void;
  generating: boolean;

  actionError: string | null;
}) {


  return (
    <div className={styles.card}>

      <div className={styles.toolbar2}>
        <div className={styles.field}>
          <label>Generate for month</label>
          <input type="date" value={billingMonth} onChange={(e) => onBillingMonthChange(e.target.value)} />
        </div>

        <button className={styles.primaryBtn} onClick={onGenerate} disabled={generating}>
          {generating ? "Generating..." : "Generate"}
        </button>
      </div>

      {actionError && (
        <div className={styles.error} style={{ marginTop: 10 }}>
          {actionError}
        </div>
      )}
    </div>
  );
}