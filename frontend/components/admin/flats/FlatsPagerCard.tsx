"use client";

import styles from "../../../app/admin/flats/page.module.css";

export function FlatsPagerCard({
  page,
  totalPages,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.pager}>
        <div className={styles.meta}>
          Page {page} / {totalPages}
        </div>

        <div className={styles.pagerBtns}>
          <button className={styles.secondaryBtn} onClick={onPrev} disabled={page <= 1}>
            Prev
          </button>
          <button className={styles.secondaryBtn} onClick={onNext} disabled={page >= totalPages}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}