"use client";

import Link from "next/link";
import styles from "../../app/subscriptions/page.module.css";

export function SubscriptionsHeader() {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.pageTitle}>My Subscriptions</h1>
      <Link href="/dashboard" className={styles.backLink}>
        Dashboard
      </Link>
    </div>
  );
}