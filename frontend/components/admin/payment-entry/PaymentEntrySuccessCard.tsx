"use client";

import styles from "../../../app/admin/payment-entry/page.module.css";

export function PaymentEntrySuccessCard({
  receiptNumber,
  paymentId,
  status,
}: {
  receiptNumber: string;
  paymentId: number;
  status: string | null;
}) {
  return (
    <div className={styles.cardSuccess}>
      <div className={styles.successTitle}>Payment recorded</div>
      <div className={styles.meta}>
        Receipt: <strong>{receiptNumber}</strong> • Payment ID: <strong>{paymentId}</strong>
        {status ? (
          <>
            {" "}
            • Subscription status: <strong>{status}</strong>
          </>
        ) : null}
      </div>
    </div>
  );
}