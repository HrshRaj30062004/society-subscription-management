"use client";

import styles from "../../../app/admin/reports/page.module.css";

export function ReportsSummaryAndBreakdown({
  billed,
  collected,
  pending,
  paymentsCount,
  pendingCount,
  byMode,
  byMonth,
  breakdownNote,
}: {
  billed: number;
  collected: number;
  pending: number;
  paymentsCount: number;
  pendingCount: number;
  byMode: Record<string, number>;
  byMonth?: Record<string, number>;
  breakdownNote?: string | null;
}) {
  const modeRows = Object.entries(byMode).sort((a, b) => b[1] - a[1]);
  const monthRows = byMonth ? Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0])) : [];

  return (
    <>
      <div className={styles.cardsGrid}>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Billed</div>
          <div className={styles.cardValue}>₹{billed.toLocaleString("en-IN")}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Collected</div>
          <div className={styles.cardValue}>₹{collected.toLocaleString("en-IN")}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Pending</div>
          <div className={styles.cardValue}>₹{pending.toLocaleString("en-IN")}</div>
        </div>
      </div>

      <div className={styles.cardsGrid}>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Payments Count</div>
          <div className={styles.cardValue}>{paymentsCount}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Pending Subscriptions</div>
          <div className={styles.cardValue}>{pendingCount}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Collection %</div>
          <div className={styles.cardValue}>
            {billed <= 0 ? "0%" : `${Math.round((collected / billed) * 100)}%`}
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.sectionTitle}>Payment mode breakdown</div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Mode</th>
                <th className={styles.thRight}>Collected</th>
              </tr>
            </thead>
            <tbody>
              {modeRows.length === 0 ? (
                <tr>
                  <td colSpan={2} className={styles.emptyCell}>
                    {breakdownNote ?? "No payments found."}
                  </td>
                </tr>
              ) : (
                modeRows.map(([k, v]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td className={styles.tdRight}>₹{Number(v).toLocaleString("en-IN")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {byMonth && (
        <div className={styles.card}>
          <div className={styles.sectionTitle}>Month-wise collection</div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Month</th>
                  <th className={styles.thRight}>Collected</th>
                </tr>
              </thead>
              <tbody>
                {monthRows.length === 0 ? (
                  <tr>
                    <td colSpan={2} className={styles.emptyCell}>
                      No payments found.
                    </td>
                  </tr>
                ) : (
                  monthRows.map(([k, v]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td className={styles.tdRight}>₹{Number(v).toLocaleString("en-IN")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}