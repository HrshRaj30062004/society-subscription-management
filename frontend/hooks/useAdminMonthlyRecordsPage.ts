"use client";

import { useEffect, useMemo, useState } from "react";
import { useAdminSubscriptions, type AdminSubscriptionRow } from "./useAdminSubscriptions";

function monthISO01(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

function monthKey(isoDate: string) {

  return String(isoDate ?? "").slice(0, 7);
}

export function useAdminMonthlyRecordsPage() {
  const vm = useAdminSubscriptions();

  const [actionErr, setActionErr] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<string>(monthISO01());

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminSubscriptionRow | null>(null);

  const filtered = useMemo(() => {
    const key = monthKey(selectedMonth);

    return vm.filteredSorted.filter((r) => monthKey(r.billing_month) === key);
  }, [vm.filteredSorted, selectedMonth]);


  const [page, setPage] = useState(1);
  const pageSize = 10;

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));

  useEffect(() => {
    setPage(1);
  }, [selectedMonth, vm.sortKey, vm.sortDir]);

  useEffect(() => {
    setPage((p) => Math.min(Math.max(p, 1), totalPages));
  }, [totalPages]);

  const paged = useMemo(() => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize, totalPages]);

  const summary = useMemo(() => {
    let paidCount = 0;
    let pendingCount = 0;
    let totalAmount = 0;
    let paidAmount = 0;
    let pendingAmount = 0;

    for (const r of filtered) {
      const amt = Number(r.amount ?? 0) || 0;
      totalAmount += amt;

      if (String(r.status).toUpperCase() === "PAID") {
        paidCount += 1;
        paidAmount += amt;
      } else {
        pendingCount += 1;
        pendingAmount += amt;
      }
    }

    return { paidCount, pendingCount, totalAmount, paidAmount, pendingAmount };
  }, [filtered]);

  async function onGenerate() {
    setActionErr(null);
    setGenerating(true);
    const res = await vm.generateForMonth(selectedMonth);
    setGenerating(false);
    if (!res.ok) setActionErr(res.message ?? "Failed to generate");
  }

  function openEdit(r: AdminSubscriptionRow) {
    setActionErr(null);
    setEditing(r);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  async function submitEdit(v: { amount: number; status?: string }) {
    if (!editing) return;

    setActionErr(null);
    const res = await vm.updateSubscription(editing.subscription_id, {
      amount: Number(v.amount),
      status: String(v.status),
    });
    if (!res.ok) setActionErr(res.message ?? "Failed to update record");
  }

  async function onMarkPaid(r: AdminSubscriptionRow) {
    setActionErr(null);
    const res = await vm.markPaid(r.subscription_id);
    if (!res.ok) setActionErr(res.message ?? "Failed to mark paid");
  }

  async function onDelete(r: AdminSubscriptionRow) {
    setActionErr(null);
    const ok = window.confirm(`Delete record for flat ${r.flat_number} (${r.billing_month})?`);
    if (!ok) return;

    const res = await vm.deleteSubscription(r.subscription_id);
    if (!res.ok) setActionErr(res.message ?? "Failed to delete record");
  }

  return {
    vm,

    actionErr,

    generating,
    selectedMonth,
    setSelectedMonth,
    onGenerate,

    filtered,
    summary,
 
    page,
    setPage,
    pageSize,
    totalFiltered,
    totalPages,
    paged,

    modalOpen,
    editing,
    openEdit,
    closeModal,
    submitEdit,

    onMarkPaid,
    onDelete,
  };
}