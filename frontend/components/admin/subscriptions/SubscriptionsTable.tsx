"use client";

import styles from "../../../app/admin/subscriptions/page.module.css";
import type { AdminSubscriptionRow } from "../../../hooks/useAdminSubscriptions";

export function SubscriptionsTable({
  rows,
  sortKey,
  sortDir,
  onSort,
  onEdit,
  onMarkPaid, // now optional
  onDelete,
}: {
  rows: AdminSubscriptionRow[];
  sortKey: string;
  sortDir: string;
  onSort: (key: "billing_month" | "flat_number" | "amount" | "status") => void;

  onEdit: (r: AdminSubscriptionRow) => void;
  onMarkPaid?: (r: AdminSubscriptionRow) => void; // ✅ optional
  onDelete: (r: AdminSubscriptionRow) => void;
}) {
  function th(label: string, key: "billing_month" | "flat_number" | "amount" | "status") {
    const active = sortKey === key;
    return (
      <button type="button" className={styles.thBtn} onClick={() => onSort(key)}>
        {label} {active ? (sortDir === "asc" ? "▲" : "▼") : ""}
      </button>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{th("Month", "billing_month")}</th>
              <th>{th("Flat", "flat_number")}</th>
              <th>{th("Amount", "amount")}</th>
              <th>{th("Status", "status")}</th>
              <th className={styles.thRight}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyCell}>
                  No subscriptions found.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.subscription_id}>
                  <td className={styles.tdStrong}>{r.billing_month}</td>
                  <td>{r.flat_number}</td>
                  <td>₹{Number(r.amount ?? 0).toLocaleString("en-IN")}</td>
                  <td>
                    <span className={r.status === "PAID" ? styles.badgePaid : styles.badgePending}>{r.status}</span>
                  </td>
                  <td className={styles.tdRight}>
                    <button className={styles.secondaryBtn} type="button" onClick={() => onEdit(r)}>
                      Edit
                    </button>

                    {/* ✅ Only show Mark Paid when handler is provided (Monthly Records) */}
                    {onMarkPaid && (
                      <button
                        className={styles.secondaryBtn}
                        type="button"
                        onClick={() => onMarkPaid(r)}
                        disabled={r.status === "PAID"}
                        title={r.status === "PAID" ? "Already paid" : "Mark as paid"}
                      >
                        Mark Paid
                      </button>
                    )}

                    <button className={styles.dangerBtn} type="button" onClick={() => onDelete(r)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}