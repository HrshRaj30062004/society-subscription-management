"use client";

import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import styles from "./page.module.css";

import { useAdminMonthlyRecordsPage } from "../../../hooks/useAdminMonthlyRecordsPage";

import { SubscriptionsTable } from "../../../components/admin/subscriptions/SubscriptionsTable";
import { SubscriptionModal } from "../../../components/admin/subscriptions/SubscriptionModal";

import { MonthlyRecordsHeader } from "../../../components/admin/monthly-records/MonthlyRecordsHeader";
import { MonthlyRecordsToolbarCard } from "../../../components/admin/monthly-records/MonthlyRecordsToolbarCard";
import { MonthlyRecordsSummaryCards } from "../../../components/admin/monthly-records/MonthlyRecordsSummaryCards";

export default function AdminMonthlyRecordsPage() {
  const p = useAdminMonthlyRecordsPage();
  const vm = p.vm;

  return (
    <RequireAuth requiredRole="admin">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <AdminSidebarNav />
            </aside>

            <main className={styles.main}>
              <MonthlyRecordsHeader onRefresh={vm.refresh} />

              <MonthlyRecordsToolbarCard
                selectedMonth={p.selectedMonth}
                onMonthChange={p.setSelectedMonth}
                onGenerate={p.onGenerate}
                generating={p.generating}
                recordsCount={p.totalFiltered}
                actionError={p.actionErr}
              />

              <MonthlyRecordsSummaryCards
                totalAmount={p.summary.totalAmount}
                paidCount={p.summary.paidCount}
                paidAmount={p.summary.paidAmount}
                pendingCount={p.summary.pendingCount}
                pendingAmount={p.summary.pendingAmount}
              />

              {vm.loading && <div className={styles.loading}>Loading...</div>}
              {vm.error && <div className={styles.error}>{vm.error}</div>}

              {!vm.loading && !vm.error && (
                <>
                  <SubscriptionsTable
                    rows={p.paged} // ✅ paginated
                    sortKey={vm.sortKey}
                    sortDir={vm.sortDir}
                    onSort={vm.toggleSort}
                    onEdit={p.openEdit}
                    onMarkPaid={p.onMarkPaid}
                    onDelete={p.onDelete}
                  />

                  {p.totalFiltered > 0 && (
                    <div className={styles.pager}>
                      <button
                        type="button"
                        className={styles.pagerBtn}
                        onClick={() => p.setPage(p.page - 1)}
                        disabled={p.page <= 1}
                      >
                        Prev
                      </button>

                      <div className={styles.pagerInfo}>
                        Page <b>{p.page}</b> of <b>{p.totalPages}</b> • <b>{p.totalFiltered}</b> records
                      </div>

                      <button
                        type="button"
                        className={styles.pagerBtn}
                        onClick={() => p.setPage(p.page + 1)}
                        disabled={p.page >= p.totalPages}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}

              <SubscriptionModal
                open={p.modalOpen}
                mode="edit"
                flats={vm.flats}
                plans={vm.plans}
                initial={p.editing}
                onClose={p.closeModal}
                onSubmit={p.submitEdit}
              />
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}