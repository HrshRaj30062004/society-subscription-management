"use client";

import styles from "../../../app/admin/subscriptions/page.module.css";

export function SubscriptionsHeader({
  onRefresh,
  onAdd,
}: {
  onRefresh: () => void;
  onAdd: () => void;
}) {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.title}>Subscriptions</h1>

      <div className={styles.actions}>
        <button className={styles.primaryBtn} onClick={onAdd}>
          Add Subscription
        </button>
      </div>
    </div>
  );
}