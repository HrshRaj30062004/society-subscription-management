"use client";

import Link from "next/link";
import styles from "../../app/pay-now/page.module.css";

export function PayNowHeader() {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.pageTitle}>Pay Now</h1>

      <div className={styles.headerActions}>
        <Link href="/subscriptions" className={styles.headerLink}>
          Subscriptions
        </Link>
        <Link href="/dashboard" className={styles.headerLink}>
          Dashboard
        </Link>
      </div>
    </div>
  );
}