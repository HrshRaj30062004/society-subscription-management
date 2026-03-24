"use client";

import styles from "../../../app/admin/flats/page.module.css";
import type { Flat } from "../../../hooks/useAdminFlats";

export function FlatsTable({
  rows,
  onSort,
  sortKey,
  sortDir,
  onEdit,
  onDelete,
}: {
  rows: Flat[];
  onSort: (key: "flat_number" | "block" | "flat_type" | "occupancy_status") => void;
  sortKey: string;
  sortDir: string;
  onEdit: (f: Flat) => void;
  onDelete: (f: Flat) => void;
}) {
  function th(label: string, key: "flat_number" | "block" | "flat_type" | "occupancy_status") {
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
              <th>{th("Flat", "flat_number")}</th>
              <th>{th("Block", "block")}</th>
              <th>{th("Type", "flat_type")}</th>
              <th>{th("Occupancy", "occupancy_status")}</th>
              <th className={styles.thRight}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyCell}>
                  No flats found.
                </td>
              </tr>
            ) : (
              rows.map((f) => (
                <tr key={f.flat_id}>
                  <td className={styles.tdStrong}>{f.flat_number}</td>
                  <td>{f.block ?? "-"}</td>
                  <td>{f.flat_type ?? "-"}</td>
                  <td>{f.occupancy_status ?? "-"}</td>
                  <td className={styles.tdRight}>
                    <button type="button" className={styles.secondaryBtn} onClick={() => onEdit(f)}>
                      Edit
                    </button>
                    <button type="button" className={styles.dangerBtn} onClick={() => onDelete(f)}>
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