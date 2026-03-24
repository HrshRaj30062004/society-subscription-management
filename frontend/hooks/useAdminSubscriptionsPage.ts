"use client";

import { useMemo, useState } from "react";
import { useAdminSubscriptions, type AdminSubscriptionRow } from "./useAdminSubscriptions";

function defaultMonthISO01() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function useAdminSubscriptionsPage() {
  const vm = useAdminSubscriptions();

  const [actionErr, setActionErr] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [genMonth, setGenMonth] = useState<string>(defaultMonthISO01());

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editing, setEditing] = useState<AdminSubscriptionRow | null>(null);

  const showingFrom = useMemo(
    () => (vm.total === 0 ? 0 : (vm.page - 1) * vm.pageSize + 1),
    [vm.total, vm.page, vm.pageSize]
  );
  const showingTo = useMemo(
    () => Math.min(vm.total, vm.page * vm.pageSize),
    [vm.total, vm.page, vm.pageSize]
  );

  function openAdd() {
    setActionErr(null);
    setModalMode("add");
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(r: AdminSubscriptionRow) {
    setActionErr(null);
    setModalMode("edit");
    setEditing(r);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  async function onGenerate() {
    setActionErr(null);
    setGenerating(true);
    const res = await vm.generateForMonth(genMonth);
    setGenerating(false);
    if (!res.ok) setActionErr(res.message ?? "Failed to generate");
  }

  async function submitModal(v: {
    flat_id?: number;
    plan_id?: number;
    billing_month?: string;
    amount: number;
    status?: string;
  }) {
    setActionErr(null);

    if (modalMode === "add") {
      const res = await vm.createSubscription({
        flat_id: Number(v.flat_id),
        plan_id: Number(v.plan_id),
        billing_month: String(v.billing_month),
        amount: Number(v.amount),
      });
      if (!res.ok) setActionErr(res.message ?? "Failed to create subscription");
      return;
    }

    if (!editing) return;

    const res = await vm.updateSubscription(editing.subscription_id, {
      amount: Number(v.amount),
      status: String(v.status),
    });
    if (!res.ok) setActionErr(res.message ?? "Failed to update subscription");
  }

  async function onMarkPaid(r: AdminSubscriptionRow) {
    setActionErr(null);
    const res = await vm.markPaid(r.subscription_id);
    if (!res.ok) setActionErr(res.message ?? "Failed to mark paid");
  }

  async function onDelete(r: AdminSubscriptionRow) {
    setActionErr(null);

    const ok = window.confirm(`Delete subscription for flat ${r.flat_number} (${r.billing_month})?`);
    if (!ok) return;

    const res = await vm.deleteSubscription(r.subscription_id);
    if (!res.ok) setActionErr(res.message ?? "Failed to delete subscription");
  }

  function prevPage() {
    vm.setPage(Math.max(1, vm.page - 1));
  }

  function nextPage() {
    vm.setPage(Math.min(vm.totalPages, vm.page + 1));
  }

  return {
    vm,

    actionErr,

    generating,
    genMonth,
    setGenMonth,

    modalOpen,
    modalMode,
    editing,

    showingFrom,
    showingTo,

    openAdd,
    openEdit,
    closeModal,

    onGenerate,
    submitModal,
    onMarkPaid,
    onDelete,

    prevPage,
    nextPage,
  };
}