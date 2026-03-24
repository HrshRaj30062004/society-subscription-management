"use client";

import Link from "next/link";
import styles from "../dashboard.module.css";

function pillClass(statusRaw: any) {
  const status = String(statusRaw ?? "").toUpperCase();
  if (status === "PAID") return [styles.pillBase, styles.pillPaid].join(" ");
  if (status === "PENDING") return [styles.pillBase, styles.pillPending].join(" ");
  return [styles.pillBase, styles.pillDefault].join(" ");
}

export function CurrentMonthCard({
  currentMonthSub,
  formatMonthYear,
  formatINR,
  toNumber,
}: {
  currentMonthSub:
    | { subscription_id: number; billing_month: string; amount: string; status: string }
    | null;
  formatMonthYear: (iso: string) => string;
  formatINR: (n: number) => string;
  toNumber: (v: any) => number;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeaderRow}>
        <h2 className={styles.cardHeading}>Current Month</h2>
        <Link href="/subscriptions" className={styles.viewAllLink}>
          View all
        </Link>
      </div>

      <div className={styles.cardBody}>
        {!currentMonthSub ? (
          <p className={styles.mutedText}>No subscription generated.</p>
        ) : (
          <div className={styles.bodyStack}>
            <div className={styles.itemText}>{formatMonthYear(currentMonthSub.billing_month)}</div>

            <div className={styles.rowBetween}>
              <span className={styles.itemText}>Amount</span>
              <span className={styles.itemTitle}>₹{formatINR(toNumber(currentMonthSub.amount))}</span>
            </div>

            <div className={styles.rowBetween}>
              <span className={styles.itemText}>Status</span>
              <span className={pillClass(currentMonthSub.status)}>{currentMonthSub.status}</span>
            </div>

            {String(currentMonthSub.status).toUpperCase() !== "PAID" && (
              <Link href={`/pay-now?subscription_id=${currentMonthSub.subscription_id}`} className={styles.payNowLink}>
                Pay Now
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}