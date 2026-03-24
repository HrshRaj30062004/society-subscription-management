"use client";

import { useState } from "react";
import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import styles from "./page.module.css";

import { useAdminFlats, type Flat } from "../../../hooks/useAdminFlats";
import { FlatsTable } from "../../../components/admin/flats/FlatsTable";
import { FlatModal } from "../../../components/admin/flats/FlatModal";
import { FlatsHeader } from "../../../components/admin/flats/FlatsHeader";
import { FlatsToolbarCard } from "../../../components/admin/flats/FlatsToolbarCard";
import { FlatsPagerCard } from "../../../components/admin/flats/FlatsPagerCard";

export default function AdminFlatsPage() {
  const vm = useAdminFlats();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editing, setEditing] = useState<Flat | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  function openAdd() {
    setActionErr(null);
    setModalMode("add");
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(f: Flat) {
    setActionErr(null);
    setModalMode("edit");
    setEditing(f);
    setModalOpen(true);
  }

  async function submitModal(v: { flat_number: string; block: string; flat_type: string; occupancy_status: string }) {
    setActionErr(null);

    if (modalMode === "add") {
      const res = await vm.createFlat({
        flat_number: v.flat_number,
        block: v.block,
        flat_type: v.flat_type,
      });
      if (!res.ok) setActionErr(res.message ?? "Failed to create flat");
      return;
    }

    if (!editing) return;

    const res = await vm.updateFlat(editing.flat_id, {
      flat_number: v.flat_number,
      block: v.block,
      flat_type: v.flat_type,
      occupancy_status: v.occupancy_status,
    });
    if (!res.ok) setActionErr(res.message ?? "Failed to update flat");
  }

  async function onDelete(f: Flat) {
    setActionErr(null);

    const ok = window.confirm(`Delete flat ${f.flat_number}?`);
    if (!ok) return;

    const res = await vm.deleteFlat(f.flat_id);
    if (!res.ok) setActionErr(res.message ?? "Failed to delete flat");
  }

  return (
    <RequireAuth requiredRole="admin">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <AdminSidebarNav />
            </aside>

            <main className={styles.main}>
              <FlatsHeader onRefresh={vm.refresh} onAdd={openAdd} />

              <FlatsToolbarCard
                query={vm.q}
                onQueryChange={vm.setQ}
                total={vm.total}
                page={vm.page}
                pageSize={vm.pageSize}
                actionError={actionErr}
              />

              {vm.loading && <div className={styles.loading}>Loading...</div>}
              {vm.error && <div className={styles.error}>{vm.error}</div>}

              {!vm.loading && !vm.error && (
                <>
                  <FlatsTable
                    rows={vm.paged}
                    onSort={vm.toggleSort}
                    sortKey={vm.sortKey}
                    sortDir={vm.sortDir}
                    onEdit={openEdit}
                    onDelete={onDelete}
                  />

                  <FlatsPagerCard
                    page={vm.page}
                    totalPages={vm.totalPages}
                    onPrev={() => vm.setPage(Math.max(1, vm.page - 1))}
                    onNext={() => vm.setPage(Math.min(vm.totalPages, vm.page + 1))}
                  />
                </>
              )}

              <FlatModal
                open={modalOpen}
                mode={modalMode}
                initial={editing}
                onClose={() => setModalOpen(false)}
                onSubmit={submitModal}
              />
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}