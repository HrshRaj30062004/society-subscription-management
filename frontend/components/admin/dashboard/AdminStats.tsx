"use client";

import styles from "./AdminStats.module.css";

export function AdminStats({
  totalFlats,
  totalCollection,
  pendingAmount,
}: {
  totalFlats: number;
  totalCollection: number;
  pendingAmount: number;
}) {
  return (
    <div className={styles.grid}>
      <div className={styles.card}>
        <div className={styles.iconBox}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </div>
        <div className={styles.content}>
          <div className={styles.label}>Total Flats</div>
          <div className={styles.value}>{totalFlats}</div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.iconBox} style={{ background: "linear-gradient(135deg, rgb(22 101 52) 0%, rgb(20 83 45) 100%)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="1" x2="12" y2="23"></line>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
        </div>
        <div className={styles.content}>
          <div className={styles.label}>Total Collection</div>
          <div className={styles.value}>₹{totalCollection.toLocaleString()}</div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.iconBox} style={{ background: "linear-gradient(135deg, rgb(146 64 14) 0%, rgb(120 53 15) 100%)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"></circle>
            <path d="M12 1v6m0 6v6"></path>
            <path d="M4.22 4.22l4.24 4.24m2.12 2.12l4.24 4.24"></path>
            <path d="M1 12h6m6 0h6"></path>
            <path d="M4.22 19.78l4.24-4.24m2.12-2.12l4.24-4.24"></path>
          </svg>
        </div>
        <div className={styles.content}>
          <div className={styles.label}>Pending Amount</div>
          <div className={styles.value}>₹{pendingAmount.toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}