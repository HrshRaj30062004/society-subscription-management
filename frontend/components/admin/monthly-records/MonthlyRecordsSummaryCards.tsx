"use client";

import styles from "../../../app/admin/monthly-records/page.module.css";

export function MonthlyRecordsSummaryCards({
  totalAmount,
  paidCount,
  paidAmount,
  pendingCount,
  pendingAmount,
}: {
  totalAmount: number;
  paidCount: number;
  paidAmount: number;
  pendingCount: number;
  pendingAmount: number;
}) {
  
  return (
    <div className={styles.cardsGrid}>
      <div className={styles.card}>
        <div className={styles.cardLabel}>Total Amount</div>
        <div className={styles.cardValue}>₹{totalAmount.toLocaleString("en-IN")}</div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardLabel}>Paid</div>
        <div className={styles.cardValue}>
          ₹{paidAmount}
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardLabel}>Pending</div>
        <div className={styles.cardValue}>
           ₹{pendingAmount}
        </div>
      </div>
    </div>
  );
}