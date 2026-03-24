"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { RequireAuth } from "../../components/RequireAuth";
import { SidebarNav } from "../../components/dashboard/sidebar/SidebarNav";
import styles from "./page.module.css";

import { PayNowHeader } from "../../components/pay-now/PayNowHeader";
import { OrderSummaryCard } from "../../components/pay-now/OrderSummaryCard";
import { PaymentCard } from "../../components/pay-now/PaymentCard";

import { usePayNowSubscriptions } from "../../hooks/usePayNowSubscriptions";
import { usePayNowPayment } from "../../hooks/usePayNowPayment";
import { toNumber } from "../../lib/payNow";

export default function PayNowPage() {
  const searchParams = useSearchParams();

  const preselectedId = useMemo(() => {
    const v = searchParams.get("subscription_id");
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [searchParams]);

  const {
    pendingSubs,
    subscriptionId,
    setSubscriptionId,
    selected,
    loading,
    error,
    refresh,
  } = usePayNowSubscriptions(preselectedId);

  const payment = usePayNowPayment({
    selected,
    subscriptionId,
    refreshSubscriptions: refresh,
  });

  const selectedAmount = toNumber(selected?.amount);
  const disablePay = pendingSubs.length === 0 || !selected;

  return (
    <RequireAuth requiredRole="resident">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <SidebarNav />
            </aside>

            <main className={styles.main}>
              <PayNowHeader />

              {loading && <div className={styles.loading}>Loading...</div>}
              {error && <div className={styles.error}>{error}</div>}

              {!loading && !error && (
                <div className={styles.contentGrid}>
                  <OrderSummaryCard
                    pendingSubs={pendingSubs}
                    subscriptionId={subscriptionId}
                    setSubscriptionId={setSubscriptionId}
                    selected={selected}
                  />

                  <PaymentCard
                    method={payment.method}
                    setMethod={payment.setMethod}
                    cardNumber={payment.cardNumber}
                    setCardNumber={payment.setCardNumber}
                    cardExp={payment.cardExp}
                    setCardExp={payment.setCardExp}
                    cardCvc={payment.cardCvc}
                    setCardCvc={payment.setCardCvc}
                    cardName={payment.cardName}
                    setCardName={payment.setCardName}
                    upiId={payment.upiId}
                    setUpiId={payment.setUpiId}
                    bank={payment.bank}
                    setBank={payment.setBank}
                    payErr={payment.payErr}
                    payOk={payment.payOk}
                    paying={payment.paying}
                    onPay={payment.onPay}
                    selectedAmount={selectedAmount}
                    disablePay={disablePay}
                  />
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}