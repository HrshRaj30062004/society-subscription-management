"use client";

import Link from "next/link";
import styles from "../../app/receipts/page.module.css";

export function ReceiptsHeader() {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.pageTitle}>Receipts</h1>

      <div className={styles.headerActions}>
        <Link href="/pay-now" className={styles.actionLink}>
          Pay Now
        </Link>
      </div>
    </div>
  );
}