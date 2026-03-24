"use client";

import styles from "../../../app/admin/subscriptions/page.module.css";

export function SubscriptionsPagerCard({
  page,
  totalPages,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.meta}>
        Page {page} / {totalPages}
      </div>

      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
        <button className={styles.secondaryBtn} onClick={onPrev} disabled={page <= 1}>
          Prev
        </button>
        <button className={styles.secondaryBtn} onClick={onNext} disabled={page >= totalPages}>
          Next
        </button>
      </div>
    </div>
  );
}