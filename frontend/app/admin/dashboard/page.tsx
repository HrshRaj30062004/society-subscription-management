"use client";

import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

import { useAdminDashboard } from "../../../hooks/useAdminDashboard";
import { AdminDashboardHeader } from "../../../components/admin/dashboard/AdminDashboardHeader";
import { AdminStats } from "../../../components/admin/dashboard/AdminStats";
import { CollectionChart } from "../../../components/admin/dashboard/CollectionChart";
import { RecentPayments } from "../../../components/admin/dashboard/RecentPayments";
import { clearAuth } from "../../../lib/auth";

export default function AdminDashboardPage() {
  const router = useRouter();
  const vm = useAdminDashboard();

  function handleLogout() {
    clearAuth("admin");
    router.replace("/admin/login");
  }

  const chartData = vm.data?.recent_payments || [];

  const totalCollection = Number(vm.data?.total_collection || 0);
  const totalFlats = Number(vm.data?.total_flats || 0);
  const pendingAmount = Number(vm.data?.pending_amount || 0);

  return (
    <RequireAuth requiredRole="admin">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <AdminSidebarNav />
            </aside>

            <main className={styles.main}>
              <AdminDashboardHeader onLogout={handleLogout} />

              {vm.loading && <div className={styles.loading}>Loading...</div>}
              {vm.error && <div className={styles.error}>{vm.error}</div>}

              {!vm.loading && !vm.error && vm.data && (
                <>
                  <AdminStats
                    totalFlats={totalFlats}
                    totalCollection={totalCollection}
                    pendingAmount={pendingAmount}
                  />

                  <div className={styles.chartsRow}>
                    <div className={styles.chartLeft}>
                      <CollectionChart data={vm.data.monthly_collection || []} />
                    </div>
                    <div className={styles.chartRight}>
                      <RecentPayments recentPayments={vm.data.recent_payments || []} />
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