"use client";

import styles from "../../../app/admin/reports/page.module.css";

export function ReportsFiltersCard({
  mode,
  setMode,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
}: {
  mode: "monthly" | "yearly";
  setMode: (v: "monthly" | "yearly") => void;

  selectedMonth: string;
  setSelectedMonth: (v: string) => void;

  selectedYear: number;
  setSelectedYear: (n: number) => void;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.toolbar}>
        <div className={styles.field}>
          <label>Report type</label>
          <select value={mode} onChange={(e) => setMode(e.target.value as any)}>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        {mode === "monthly" ? (
          <div className={styles.field}>
            <label>Month</label>
            <input type="date" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
          </div>
        ) : (
          <div className={styles.field}>
            <label>Year</label>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              min={2000}
              max={2100}
            />
          </div>
        )}
      </div>
    </div>
  );
}