"use client";

import styles from "../../../app/admin/flats/page.module.css";

export function FlatsHeader({
  onRefresh,
  onAdd,
}: {
  onRefresh: () => void;
  onAdd: () => void;
}) {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.title}>Flats</h1>

      <div className={styles.actions}>
        <button className={styles.primaryBtn} onClick={onAdd}>
          Add Flat
        </button>
      </div>
    </div>
  );
}