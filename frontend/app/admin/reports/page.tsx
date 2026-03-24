"use client";

import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import styles from "./page.module.css";

import { useAdminReportsPage } from "../../../hooks/useAdminReportsPage";
import { ReportsHeader } from "../../../components/admin/reports/ReportsHeader";
import { ReportsFiltersCard } from "../../../components/admin/reports/ReportsFiltersCard";
import { ReportsSummaryAndBreakdown } from "../../../components/admin/reports/ReportsSummaryAndBreakdown";

export default function AdminReportsPage() {
  const p = useAdminReportsPage();

  const isMonthly = p.mode === "monthly";

  return (
    <RequireAuth requiredRole="admin">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <AdminSidebarNav />
            </aside>

            <main className={styles.main}>
              <ReportsHeader onRefresh={p.refresh} onExportCSV={p.exportCSV} onExportPDF={p.exportPDF} />

              <ReportsFiltersCard
                mode={p.mode}
                setMode={p.setMode}
                selectedMonth={p.selectedMonth}
                setSelectedMonth={p.setSelectedMonth}
                selectedYear={p.selectedYear}
                setSelectedYear={p.setSelectedYear}
              />

              {p.loading && <div className={styles.loading}>Loading...</div>}
              {p.error && <div className={styles.error}>{p.error}</div>}

              {!p.loading && !p.error && (
                <ReportsSummaryAndBreakdown
                  billed={isMonthly ? p.monthly.billed : p.yearly.billed}
                  collected={isMonthly ? p.monthly.collected : p.yearly.collected}
                  pending={isMonthly ? p.monthly.pending : p.yearly.pending}
                  paymentsCount={isMonthly ? p.monthly.paymentsCount : p.yearly.paymentsCount}
                  pendingCount={isMonthly ? p.monthly.pendingCount : p.yearly.pendingCount}
                  byMode={isMonthly ? p.monthly.byMode : p.yearly.byMode}
                  byMonth={isMonthly ? undefined : p.yearly.byMonth}
                />
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}