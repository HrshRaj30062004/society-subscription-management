"use client";

import styles from "./AdminActivityCards.module.css";

export function AdminActivityCards({
  recentPayments,
}: {
  recentPayments: any[];
}) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Recent Payments</h3>
          <p className={styles.subtitle}>Latest transaction history</p>
        </div>
      </div>

      {!recentPayments || recentPayments.length === 0 ? (
        <div className={styles.empty}>No payments yet</div>
      ) : (
        <div className={styles.list}>
          {recentPayments.map((payment: any, idx: number) => (
            <div key={idx} className={styles.item}>
              <div className={styles.itemContent}>
                <div className={styles.itemTitle}>Payment Received</div>
                <div className={styles.itemDate}>{payment.payment_date || "N/A"}</div>
              </div>
              <div className={styles.itemAmount}>
                ₹{Number(payment.amount || 0).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}