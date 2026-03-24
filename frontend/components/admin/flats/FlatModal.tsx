"use client";

import { useEffect, useState } from "react";
import styles from "../../../app/admin/flats/page.module.css";
import type { Flat } from "../../../hooks/useAdminFlats";

export function FlatModal({
  open,
  mode,
  initial,
  onClose,
  onSubmit,
}: {
  open: boolean;
  mode: "add" | "edit";
  initial?: Flat | null;
  onClose: () => void;
  onSubmit: (v: { flat_number: string; block: string; flat_type: string; occupancy_status: string }) => Promise<void>;
}) {
  const [flatNumber, setFlatNumber] = useState("");
  const [block, setBlock] = useState("");
  const [flatType, setFlatType] = useState("");
  const [occupancy, setOccupancy] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    setErr(null);
    setSaving(false);

    setFlatNumber(initial?.flat_number ?? "");
    setBlock(initial?.block ?? "");
    setFlatType(initial?.flat_type ?? "");
    setOccupancy(initial?.occupancy_status ?? "");
  }, [open, initial]);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (!flatNumber.trim()) {
      setErr("Flat number is required.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        flat_number: flatNumber.trim(),
        block: block.trim(),
        flat_type: flatType.trim(),
        occupancy_status: occupancy.trim(),
      });
      onClose();
    } catch (e: any) {
      setErr(e?.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.modalOverlay} role="dialog" aria-modal="true">
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>{mode === "add" ? "Add flat" : "Edit flat"}</div>
          <button type="button" className={styles.secondaryBtn} onClick={onClose}>
            Close
          </button>
        </div>

        <form onSubmit={submit} className={styles.modalForm}>
          <div className={styles.field}>
            <label>Flat number</label>
            <input value={flatNumber} onChange={(e) => setFlatNumber(e.target.value)} />
          </div>

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Block</label>
              <input value={block} onChange={(e) => setBlock(e.target.value)} placeholder="A / B / C" />
            </div>

            <div className={styles.field}>
              <label>Flat type</label>
              <input value={flatType} onChange={(e) => setFlatType(e.target.value)} placeholder="2BHK / 3BHK" />
            </div>
          </div>

          {mode === "edit" && (
            <div className={styles.field}>
              <label>Occupancy status</label>
              <input value={occupancy} onChange={(e) => setOccupancy(e.target.value)} placeholder="OCCUPIED / VACANT" />
            </div>
          )}

          {err && <div className={styles.error}>{err}</div>}

          <div className={styles.modalActions}>
            <button className={styles.primaryBtn} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}