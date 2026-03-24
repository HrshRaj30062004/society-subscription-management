"use client";

import { useRouter } from "next/navigation";
import { RequireAuth } from "../../components/RequireAuth";
import { clearAuth } from "../../lib/auth";
import styles from "./page.module.css";

import {
  formatINR,
  formatMonthYear,
  monthKeyFromBillingMonth,
  toNumber,
  useResidentDashboardData,
} from "../../hooks/useResidentDashboardData";

import { DashboardHeader } from "../../components/dashboard/header/DashboardHeader";
import { SidebarNav } from "../../components/dashboard/sidebar/SidebarNav";
import { StatsGrid } from "../../components/dashboard/stats/StatsGrid";
import { CurrentMonthCard } from "../../components/dashboard/cards/CurrentMonthCard";
import { ActivityCard } from "../../components/dashboard/cards/ActivityCard";

export default function DashboardPage() {
  const router = useRouter();

  const {
    data,
    loading,
    error,
    latest2Notifications,
    latest3Subs,
    latest3Receipts,
    currentMonthSub,
  } = useResidentDashboardData();

  function handleLogout() {
    clearAuth("resident");
    router.replace("/login");
  }

  const totalDue = formatINR(toNumber(data?.total_due));
  const totalPaid = formatINR(toNumber(data?.total_paid));
  const pending = formatINR(toNumber(data?.pending_amount));
  const overdueCount = toNumber(data?.overdue_count);

  return (
    <RequireAuth requiredRole="resident">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <SidebarNav />
            </aside>

            <main className={styles.main}>
              <div className={styles.header}>
  <h1 className={styles.title}>Dashboard</h1>

  <button
    onClick={handleLogout}
    className={styles.logoutButton}
  >
    Logout
  </button>
</div>

              {!loading && !error && data && (
                <>
                  <StatsGrid
                    flat={data.flat_number ?? "-"}
                    block={data.block}
                    totalDue={totalDue}
                    totalPaid={totalPaid}
                    pending={pending}
                    overdueCount={overdueCount}
                  />

                  <div className={styles.bottomGrid}>
                    <div className={styles.currentMonthCol}>
                      <CurrentMonthCard
                        currentMonthSub={currentMonthSub}
                        formatMonthYear={formatMonthYear}
                        formatINR={formatINR}
                        toNumber={toNumber}
                      />
                    </div>

                    <div className={styles.activityCol}>
                      <ActivityCard
                        latest2Notifications={latest2Notifications}
                        latest3Subs={latest3Subs}
                        latest3Receipts={latest3Receipts}
                        formatMonthYear={formatMonthYear}
                        monthKeyFromBillingMonth={monthKeyFromBillingMonth}
                        formatINR={formatINR}
                        toNumber={toNumber}
                      />
                    </div>
                  </div>
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}