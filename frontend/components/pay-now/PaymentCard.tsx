"use client";

import Link from "next/link";
import styles from "../../app/pay-now/page.module.css";
import type { PaymentMethod } from "../../hooks/usePayNowPayment";
import { formatINR, toNumber } from "../../lib/payNow";

function tabClass(active: boolean) {
  return [styles.tabBtn, active ? styles.tabBtnActive : ""].filter(Boolean).join(" ");
}

export function PaymentCard({
  method,
  setMethod,

  cardNumber,
  setCardNumber,
  cardExp,
  setCardExp,
  cardCvc,
  setCardCvc,
  cardName,
  setCardName,

  upiId,
  setUpiId,

  bank,
  setBank,

  payErr,
  payOk,
  paying,
  onPay,

  selectedAmount,
  disablePay,
}: {
  method: PaymentMethod;
  setMethod: (m: PaymentMethod) => void;

  cardNumber: string;
  setCardNumber: (v: string) => void;
  cardExp: string;
  setCardExp: (v: string) => void;
  cardCvc: string;
  setCardCvc: (v: string) => void;
  cardName: string;
  setCardName: (v: string) => void;

  upiId: string;
  setUpiId: (v: string) => void;

  bank: string;
  setBank: (v: string) => void;

  payErr: string | null;
  payOk: { receipt: { receipt_number: string }; status: string } | null;
  paying: boolean;
  onPay: (e: React.FormEvent) => Promise<void>;

  selectedAmount: number;
  disablePay: boolean;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.cardTitle}>Pay with</div>

      <div className={styles.tabsRow}>
        <button type="button" onClick={() => setMethod("CARD")} className={tabClass(method === "CARD")}>
          Card
        </button>
        <button type="button" onClick={() => setMethod("UPI")} className={tabClass(method === "UPI")}>
          UPI
        </button>
        <button type="button" onClick={() => setMethod("NETBANKING")} className={tabClass(method === "NETBANKING")}>
          Netbanking
        </button>
      </div>

      <form onSubmit={onPay} className={styles.form}>
        {method === "CARD" && (
          <>
            <div>
              <label className={styles.label}>Card number</label>
              <input
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className={styles.input}
                placeholder="1234 1234 1234 1234"
                inputMode="numeric"
              />
            </div>

            <div className={styles.grid2}>
              <div>
                <label className={styles.label}>Expiry</label>
                <input
                  value={cardExp}
                  onChange={(e) => setCardExp(e.target.value)}
                  className={styles.input}
                  placeholder="MM/YY"
                  inputMode="numeric"
                />
              </div>
              <div>
                <label className={styles.label}>CVC</label>
                <input
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  className={styles.input}
                  placeholder="123"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div>
              <label className={styles.label}>Name on card</label>
              <input
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className={styles.input}
                placeholder="Full name"
              />
            </div>
          </>
        )}

        {method === "UPI" && (
          <div>
            <label className={styles.label}>UPI ID</label>
            <input value={upiId} onChange={(e) => setUpiId(e.target.value)} className={styles.input} placeholder="name@bank" />
            <div className={styles.helpText} style={{ marginTop: 6 }}>
              You’ll be “redirected” (simulated) after Pay.
            </div>
          </div>
        )}

        {method === "NETBANKING" && (
          <div>
            <label className={styles.label}>Bank</label>
            <select value={bank} onChange={(e) => setBank(e.target.value)} className={styles.select}>
              <option value="HDFC">HDFC</option>
              <option value="ICICI">ICICI</option>
              <option value="SBI">SBI</option>
              <option value="AXIS">AXIS</option>
            </select>
            <div className={styles.helpText} style={{ marginTop: 6 }}>
              Netbanking authorization is simulated.
            </div>
          </div>
        )}

        {payErr && <div className={styles.error}>{payErr}</div>}

        {payOk && (
          <div className={styles.successBox}>
            <div className={styles.successTitle}>Payment successful (recorded)</div>
            <div style={{ marginTop: 6 }}>
              Receipt: <b>{payOk.receipt?.receipt_number}</b>
            </div>
            <div>
              Status: <b>{payOk.status}</b>
            </div>

            <Link
              href={`/receipts?receipt_number=${encodeURIComponent(payOk.receipt.receipt_number)}`}
              className={styles.successLink}
            >
              View receipt
            </Link>
          </div>
        )}

        <button disabled={paying || disablePay} className={styles.payBtn}>
          {paying ? "Processing…" : selectedAmount ? `Pay ₹${formatINR(toNumber(selectedAmount))}` : "Pay"}
        </button>
      </form>
    </div>
  );
}