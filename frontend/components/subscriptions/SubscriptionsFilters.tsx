"use client";

import styles from "../../app/subscriptions/page.module.css";

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export function SubscriptionsFilters({
  now,
  filterMonth,
  setFilterMonth,
  filterYear,
  setFilterYear,
}: {
  now: Date;
  filterMonth: number | "all";
  setFilterMonth: (v: number | "all") => void;
  filterYear: number | "all";
  setFilterYear: (v: number | "all") => void;
}) {
  return (
    <div className={styles.card}>
      <div className={styles.filtersGrid}>
        <div>
          <label className={styles.fieldLabel}>Month</label>
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value === "all" ? "all" : Number(e.target.value))}
            className={styles.select}
          >
            <option value="all">All</option>
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={styles.fieldLabel}>Year</label>
          <input
            type="number"
            min={2000}
            max={2100}
            value={filterYear === "all" ? "" : filterYear}
            onChange={(e) => {
              const v = e.target.value.trim();
              setFilterYear(v === "" ? "all" : Number(v));
            }}
            placeholder="All"
            className={styles.input}
          />
        </div>

        <div className={styles.actionsRow}>
          <button
            type="button"
            onClick={() => {
              setFilterMonth(now.getMonth() + 1);
              setFilterYear(now.getFullYear());
            }}
            className={styles.button}
          >
            Reset to current
          </button>

          <button
            type="button"
            onClick={() => {
              setFilterMonth("all");
              setFilterYear("all");
            }}
            className={styles.button}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}