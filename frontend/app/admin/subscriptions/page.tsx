"use client";

import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import styles from "./page.module.css";

import { useAdminSubscriptionsPage } from "../../../hooks/useAdminSubscriptionsPage";

import { SubscriptionsHeader } from "../../../components/admin/subscriptions/SubscriptionsHeader";
import { SubscriptionsToolbarCard } from "../../../components/admin/subscriptions/SubscriptionsToolbarCard";
import { SubscriptionModal } from "../../../components/admin/subscriptions/SubscriptionModal";
import { SubscriptionPlansCard } from "../../../components/admin/subscriptions/SubscriptionPlansCard";

export default function AdminSubscriptionsPage() {
  const p = useAdminSubscriptionsPage();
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
              <SubscriptionsHeader onRefresh={vm.refresh} onAdd={p.openAdd} />

              <SubscriptionPlansCard plans={vm.plans} onUpdated={vm.refresh} />

              <SubscriptionsToolbarCard
                query={vm.q}
                onQueryChange={vm.setQ}
                total={vm.total}
                page={vm.page}
                pageSize={vm.pageSize}
                billingMonth={p.genMonth}
                onBillingMonthChange={p.setGenMonth}
                onGenerate={p.onGenerate}
                generating={p.generating}
                actionError={p.actionErr}
              />

              <SubscriptionModal
                open={p.modalOpen}
                mode={p.modalMode}
                flats={vm.flats}
                plans={vm.plans}
                initial={p.editing}
                onClose={p.closeModal}
                onSubmit={p.submitModal}
              />
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}