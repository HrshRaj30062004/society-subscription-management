"use client";

import styles from "../../../app/admin/monthly-records/page.module.css";

export function MonthlyRecordsHeader({ onRefresh }: { onRefresh: () => void }) {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.title}>Monthly Records</h1>
   
    </div>
  );
}