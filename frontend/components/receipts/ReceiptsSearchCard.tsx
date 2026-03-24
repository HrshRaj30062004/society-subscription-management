"use client";

import styles from "../../app/receipts/page.module.css";

export function ReceiptsSearchCard({
  query,
  setQuery,
  count,
}: {
  query: string;
  setQuery: (v: string) => void;
  count: number;
}) {
  return (
    <div className={styles.card}>
      <label className={styles.label}>Search (receipt number / flat)</label>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={styles.input}
        placeholder="e.g. REC-000123 or B-102"
      />
      <div className={styles.helperText}>
        Showing <span className={styles.helperStrong}>{count}</span> receipt(s)
      </div>
    </div>
  );
}