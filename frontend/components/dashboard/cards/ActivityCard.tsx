"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "../dashboard.module.css";

function pillClass(statusRaw: any) {
  const status = String(statusRaw ?? "").toUpperCase();
  if (status === "PAID") return [styles.pillBase, styles.pillPaid].join(" ");
  if (status === "PENDING") return [styles.pillBase, styles.pillPending].join(" ");
  return [styles.pillBase, styles.pillDefault].join(" ");
}

export function ActivityCard({
  latest2Notifications,
  latest3Subs,
  latest3Receipts,
  formatMonthYear,
  monthKeyFromBillingMonth,
  formatINR,
  toNumber,
}: {
  latest2Notifications: any[];
  latest3Subs: any[];
  latest3Receipts: any[];
  formatMonthYear: (iso: string) => string;
  monthKeyFromBillingMonth?: (iso: string) => string | null;
  formatINR: (n: number) => string;
  toNumber: (v: any) => number;
}) {
  const [activityTab, setActivityTab] = useState<"notifications" | "subscriptions" | "receipts">("notifications");

  const activityViewAllHref = useMemo(() => {
    return activityTab === "notifications"
      ? "/notifications"
      : activityTab === "subscriptions"
        ? "/subscriptions"
        : "/receipts";
  }, [activityTab]);

  const tabs = [
    { value: "notifications", label: "Notifications" },
    { value: "subscriptions", label: "Subscriptions" },
    { value: "receipts", label: "Receipts" },
  ];

  return (
    <div className={styles.card}>
      <div className={styles.cardHeaderRow}>
        <h2 className={styles.cardHeading}>Activity</h2>
        <Link href={activityViewAllHref} className={styles.viewAllLink}>
          View all
        </Link>
      </div>

      <div className={styles.tabsContainer}>
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActivityTab(tab.value as any)}
            className={[
              styles.tabButton,
              activityTab === tab.value ? styles.tabButtonActive : "",
            ]
              .join(" ")
              .trim()}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={styles.list}>
        {activityTab === "notifications" &&
          (latest2Notifications.length === 0 ? (
            <p className={styles.mutedText}>No notifications</p>
          ) : (
            latest2Notifications.map((n) => (
              <div key={n.notification_id} className={styles.listItem}>
                <div className={styles.itemTitle}>{n.title}</div>
                <div className={styles.itemText}>{n.message}</div>
              </div>
            ))
          ))}

        {activityTab === "subscriptions" &&
          (latest3Subs.length === 0 ? (
            <p className={styles.mutedText}>No subscriptions</p>
          ) : (
            latest3Subs.map((s) => (
              <div key={s.subscription_id} className={styles.rowBetween}>
                <span className={styles.itemText}>{formatMonthYear(s.billing_month)}</span>
                <span className={pillClass(s.status)}>{s.status}</span>
              </div>
            ))
          ))}

        {activityTab === "receipts" &&
          (latest3Receipts.length === 0 ? (
            <p className={styles.mutedText}>No receipts</p>
          ) : (
            latest3Receipts.map((r) => (
              <div key={r.receipt_id} className={styles.rowBetween}>
                <span className={styles.itemText}>{r.receipt_number}</span>
                <span className={styles.itemTitle}>₹{formatINR(toNumber(r.amount))}</span>
              </div>
            ))
          ))}
      </div>
    </div>
  );
}