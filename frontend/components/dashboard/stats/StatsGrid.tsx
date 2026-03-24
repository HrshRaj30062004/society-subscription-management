"use client";

import styles from "../dashboard.module.css";

function StatCard({ title, value, sub }: { title: string; value: string; sub?: string }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statTitle}>{title}</div>
      <div className={styles.statValue}>{value}</div>
      {sub ? <div className={styles.statSub}>{sub}</div> : null}
    </div>
  );
}

export function StatsGrid({
  flat,
  block,
  totalDue,
  totalPaid,
  pending,
  overdueCount,
}: {
  flat: string;
  block?: string;
  totalDue: string;
  totalPaid: string;
  pending: string;
  overdueCount: number;
}) {
  return (
    <div className={styles.statsGrid}>
      <StatCard title="Flat" value={flat} sub={block ? `Block ${block}` : undefined} />
      <StatCard title="Total Due" value={`₹${totalDue}`} />
      <StatCard title="Total Paid" value={`₹${totalPaid}`} />
      <StatCard title="Pending" value={`₹${pending}`} />
      <StatCard title="Overdue" value={String(overdueCount)} />
    </div>
  );
}