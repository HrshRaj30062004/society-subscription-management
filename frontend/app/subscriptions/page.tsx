"use client";

import { useMemo, useState } from "react";
import { RequireAuth } from "../../components/RequireAuth";
import { SidebarNav } from "../../components/dashboard/sidebar/SidebarNav";
import { useMySubscriptionsData, type MySubscription } from "../../hooks/useMySubscriptionsData";
import styles from "./page.module.css";

import { SubscriptionsHeader } from "../../components/subscriptions/SubscriptionsHeader";
import { SubscriptionsFilters } from "../../components/subscriptions/SubscriptionsFilters";
import { SubscriptionsTable } from "../../components/subscriptions/SubscriptionsTable";

// Converts "YYYY-MM-DD" => "YYYY-MM"
function monthKeyFromBillingMonth(iso: string): string | null {
  if (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso.slice(0, 7);

  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;

  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export default function SubscriptionsPage() {
  const { subscriptions, receiptBySubscriptionId, loading, error } = useMySubscriptionsData();

  const now = useMemo(() => new Date(), []);
  const [filterMonth, setFilterMonth] = useState<number | "all">(now.getMonth() + 1);
  const [filterYear, setFilterYear] = useState<number | "all">(now.getFullYear());

  const rowsAll = useMemo(() => {
    return subscriptions
      .map((subscription) => ({ subscription, key: monthKeyFromBillingMonth(subscription.billing_month) }))
      .filter((x) => x.key !== null) as { subscription: MySubscription; key: string }[];
  }, [subscriptions]);

  const filteredRows = useMemo(() => {
    return rowsAll.filter(({ key }) => {
      const [yy, mm] = key.split("-").map((x) => Number(x));
      const yearOk = filterYear === "all" ? true : yy === filterYear;
      const monthOk = filterMonth === "all" ? true : mm === filterMonth;
      return yearOk && monthOk;
    });
  }, [rowsAll, filterMonth, filterYear]);

  return (
    <RequireAuth requiredRole="resident">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <SidebarNav />
            </aside>

            <main className={styles.main}>
              <SubscriptionsHeader />

              <SubscriptionsFilters
                now={now}
                filterMonth={filterMonth}
                setFilterMonth={setFilterMonth}
                filterYear={filterYear}
                setFilterYear={setFilterYear}
              />

              {loading && <div className={styles.loading}>Loading...</div>}
              {error && <div className={styles.error}>{error}</div>}

              {!loading && !error && (
                <SubscriptionsTable rows={filteredRows} receiptBySubscriptionId={receiptBySubscriptionId} />
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}