"use client";

import styles from "../../../app/admin/reports/page.module.css";

export function ReportsHeader({
  onRefresh,
  onExportCSV,
  onExportPDF,
}: {
  onRefresh: () => void;
  onExportCSV: () => void;
  onExportPDF: () => void;
}) {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.title}>Reports</h1>

      <div className={styles.actions}>
        <button type="button" className={styles.primaryBtn} onClick={onExportCSV}>
          Download CSV
        </button>
        <button type="button" className={styles.primaryBtn} onClick={onExportPDF}>
          Download PDF
        </button>
      </div>
    </div>
  );
}