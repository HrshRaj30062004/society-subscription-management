"use client";

import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import styles from "./page.module.css";

import { useAdminPaymentEntryPage } from "../../../hooks/useAdminPaymentEntryPage";
import { PaymentEntryHeader } from "../../../components/admin/payment-entry/PaymentEntryHeader";
import { PaymentEntryFormCard } from "../../../components/admin/payment-entry/PaymentEntryFormCard";
import { PaymentEntrySuccessCard } from "../../../components/admin/payment-entry/PaymentEntrySuccessCard";

export default function AdminPaymentEntryPage() {
  const vm = useAdminPaymentEntryPage();

  return (
    <RequireAuth requiredRole="admin">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <AdminSidebarNav />
            </aside>

            <main className={styles.main}>
              <PaymentEntryHeader onRefresh={vm.refresh} />

              {vm.loading && <div className={styles.loading}>Loading...</div>}
              {vm.error && <div className={styles.error}>{vm.error}</div>}

              {!vm.loading && !vm.error && (
                <>
                  {vm.success && (
                    <PaymentEntrySuccessCard
                      receiptNumber={vm.success.receipt_number}
                      paymentId={vm.success.payment_id}
                      status={vm.success.status}
                    />
                  )}

                  <PaymentEntryFormCard
                    flats={vm.flats}
                    flatId={vm.flatId}
                    setFlatId={vm.setFlatId}
                    month={vm.month}
                    setMonth={vm.setMonth}
                    selectedSubscription={vm.selectedSubscription}
                    paymentMode={vm.paymentMode}
                    setPaymentMode={vm.setPaymentMode}
                    amount={vm.amount}
                    setAmount={vm.setAmount}
                    transactionId={vm.transactionId}
                    setTransactionId={vm.setTransactionId}
                    submitting={vm.submitting}
                    onSubmit={vm.submit}
                    actionError={vm.actionError}
                  />
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}