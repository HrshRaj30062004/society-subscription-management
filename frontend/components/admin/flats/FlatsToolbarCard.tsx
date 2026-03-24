"use client";

import styles from "../../../app/admin/flats/page.module.css";

export function FlatsToolbarCard({
  query,
  onQueryChange,
  total,
  page,
  pageSize,
  actionError,
}: {
  query: string;
  onQueryChange: (v: string) => void;
  total: number;
  page: number;
  pageSize: number;
  actionError: string | null;
}) {
  const showingFrom = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingTo = Math.min(total, page * pageSize);

  return (
    <div className={styles.card}>
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          placeholder="Search by flat, block, type, occupancy..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />

        <div className={styles.meta}>
          Showing {showingFrom}-{showingTo} of {total}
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