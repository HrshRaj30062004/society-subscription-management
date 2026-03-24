"use client";

import styles from "../../../app/admin/payment-entry/page.module.css";

export function PaymentEntryHeader({ onRefresh }: { onRefresh: () => void }) {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.title}>Payment Entry</h1>
    </div>
  );
}