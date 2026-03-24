"use client";

import styles from "./RecentPayments.module.css";

type Payment = {
  amount?: string | number;
  payment_date?: string;
};

export function RecentPayments({ recentPayments }: { recentPayments: Payment[] }) {

  const latestPayments = Array.isArray(recentPayments) 
    ? recentPayments.slice(0, 8) 
    : [];

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Recent Payments</h3>
        <p className={styles.subtitle}>Latest transactions</p>
      </div>

      {latestPayments.length === 0 ? (
        <div className={styles.empty}>No payments yet</div>
      ) : (
        <div className={styles.list}>
          {latestPayments.map((payment: Payment, idx: number) => (
            <div key={idx} className={styles.item}>
              <div className={styles.itemInfo}>
                <div className={styles.itemDate}>
                  {payment.payment_date || "N/A"}
                </div>
              </div>
              <div className={styles.itemAmount}>
                ₹{Number(payment.amount || 0).toLocaleString("en-IN")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}