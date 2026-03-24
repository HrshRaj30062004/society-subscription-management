"use client";

import Link from "next/link";
import styles from "../../app/subscriptions/page.module.css";
import type { MyReceipt, MySubscription } from "../../hooks/useMySubscriptionsData";

function toNumber(value: any) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function formatINR(amount: number) {
  return amount.toLocaleString("en-IN");
}

function labelForKey(key: string) {
  const d = new Date(`${key}-01T00:00:00Z`);
  return d.toLocaleString("en-IN", { month: "long", year: "numeric" });
}

function statusPillClass(statusRaw: any) {
  const status = String(statusRaw ?? "").toUpperCase();
  const base = styles.pillBase;

  if (status === "PAID") return [base, styles.pillPaid].join(" ");
  if (status === "PENDING") return [base, styles.pillPending].join(" ");
  return [base, styles.pillDefault].join(" ");
}

export function SubscriptionsTable({
  rows,
  receiptBySubscriptionId,
}: {
  rows: { subscription: MySubscription; key: string }[];
  receiptBySubscriptionId: Record<number, MyReceipt[]>; // ✅ changed from Map to Record
}) {
  return (
    <div className={styles.tableWrap}>
      <div className={styles.tableHeaderRow}>
        <div className={[styles.cell, styles.col3].join(" ")}>Month</div>
        <div className={[styles.cell, styles.col2].join(" ")}>Amount</div>
        <div className={[styles.cell, styles.col2].join(" ")}>Status</div>
        <div className={[styles.cell, styles.col2].join(" ")}>Payment Mode</div>
        <div className={[styles.cell, styles.col1].join(" ")}>Receipt</div>
        <div className={[styles.cell, styles.col2, styles.right].join(" ")}>Action</div>
      </div>

      {rows.length === 0 ? (
        <div className={styles.emptyState}>No subscription records found.</div>
      ) : (
        rows.map(({ subscription, key }) => {
          // ✅ your hook stores an array; we just use the first receipt (same as earlier intent)
          const receipt = receiptBySubscriptionId[subscription.subscription_id]?.[0];

          return (
            <div key={subscription.subscription_id} className={styles.tableRow}>
              <div className={[styles.cell, styles.col3].join(" ")}>{labelForKey(key)}</div>

              <div className={[styles.cell, styles.col2].join(" ")}>
                ₹{formatINR(toNumber(subscription.amount))}
              </div>

              <div className={[styles.cell, styles.col2].join(" ")}>
                <span className={statusPillClass(subscription.status)}>{String(subscription.status)}</span>
              </div>

              <div className={[styles.cell, styles.col2].join(" ")}>{receipt?.payment_mode ?? "-"}</div>

              <div className={[styles.cell, styles.col1].join(" ")}>
                {receipt?.receipt_number ? (
                  <Link
                    href={`/receipts?receipt_number=${encodeURIComponent(receipt.receipt_number)}`}
                    className={styles.link}
                  >
                    View
                  </Link>
                ) : (
                  "-"
                )}
              </div>

              <div className={[styles.cell, styles.col2, styles.right].join(" ")}>
                <Link href={`/subscriptions/${key}`} className={styles.link}>
                  View
                </Link>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}