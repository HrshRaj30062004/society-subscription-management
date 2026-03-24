"use client";

import styles from "../../../app/admin/monthly-records/page.module.css";

export function MonthlyRecordsToolbarCard({
  selectedMonth,
  onMonthChange,
  onGenerate,
  generating,
  recordsCount,
  actionError,
}: {
  selectedMonth: string;
  onMonthChange: (v: string) => void;
  onGenerate: () => void;
  generating: boolean;
  recordsCount: number;
  actionError: string | null;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.toolbar}>
        <div className={styles.field}>
          <label>Month</label>
          <input type="date" value={selectedMonth} onChange={(e) => onMonthChange(e.target.value)} />
        </div>

        <button className={styles.primaryBtn} onClick={onGenerate} disabled={generating}>
          {generating ? "Generating..." : "Generate for Month"}
        </button>

        <div className={styles.meta}>
          Records: <strong>{recordsCount}</strong>
        </div>
      </div>

      {actionError && (
        <div className={styles.error} style={{ marginTop: 10 }}>
          {actionError}
        </div>
      )}
    </div>
  );
}