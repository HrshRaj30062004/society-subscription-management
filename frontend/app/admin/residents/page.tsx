"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import { apiFetch } from "../../../lib/api";
import { clearAuth } from "../../../lib/auth";
import styles from "./page.module.css";

type FlatRow = {
  flat_id: number;
  flat_number: string;
  flat_type?: string;
};

type ResidentRow = {
  resident_id: number;
  name: string;
  email: string;
  phone: string | null;
  flat_id: number;
  flat_number: string;
};

function randomTempPassword(len = 10) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default function AdminResidentsPage() {
  const router = useRouter();
  const sp = useSearchParams();

  // create resident
  const [flats, setFlats] = useState<FlatRow[]>([]);
  const [loadingFlats, setLoadingFlats] = useState(true);

  const [flatId, setFlatId] = useState<number | "">("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // residents list + delete
  const [residents, setResidents] = useState<ResidentRow[]>([]);
  const [loadingResidents, setLoadingResidents] = useState(true);
  const [listErr, setListErr] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const prefillFlatId = useMemo(() => {
    const v = sp.get("flat_id");
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) ? n : null;
  }, [sp]);

  useEffect(() => {
    if (prefillFlatId != null) setFlatId(prefillFlatId);
  }, [prefillFlatId]);

  function handleAuthError(e: any) {
    if (e?.status === 401) {
      clearAuth();
      router.replace("/admin/login");
      return true;
    }
    return false;
  }

  async function loadFlats() {
    setLoadingFlats(true);
    try {
      const res = await apiFetch<any>("/flats", { auth: true });
      const list: FlatRow[] = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      setFlats(list);
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setErr(e?.message ?? "Failed to load flats");
    } finally {
      setLoadingFlats(false);
    }
  }

  async function loadResidents() {
    setLoadingResidents(true);
    setListErr(null);
    try {
      const res = await apiFetch<any>("/residents", { auth: true });
      const list: ResidentRow[] = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      setResidents(list);
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setListErr(e?.message ?? "Failed to load residents");
    } finally {
      setLoadingResidents(false);
    }
  }

  useEffect(() => {
    loadFlats();
    loadResidents();

  }, []);

  async function onCreateResident(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);

    if (!flatId) return setErr("Please select a flat.");
    if (!name.trim()) return setErr("Name is required.");
    if (!email.trim()) return setErr("Email is required.");
    if (!password) return setErr("Password is required.");
    if (password !== confirm) return setErr("Password confirmation does not match.");

    setSubmitting(true);
    try {
      await apiFetch("/auth/register", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          flat_id: Number(flatId),
          password,
        }),
      });

      setMsg("Resident account created successfully.");
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirm("");

      await loadResidents();
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setErr(e?.message ?? "Failed to create resident");
    } finally {
      setSubmitting(false);
    }
  }

  async function onDeleteResident(resident_id: number, residentName: string) {
    setListErr(null);

    const ok = window.confirm(`Delete resident "${residentName}"?\n\nThis action cannot be undone.`);
    if (!ok) return;

    setDeletingId(resident_id);
    try {
      await apiFetch(`/residents/${resident_id}`, {
        method: "DELETE",
        auth: true,
      });

      // refresh
      setResidents((prev) => prev.filter((r) => r.resident_id !== resident_id));
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setListErr(e?.message ?? "Failed to delete resident");
    } finally {
      setDeletingId(null);
    }
  }

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const total = residents.length;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

  // keep page in range when data/pageSize changes
  useEffect(() => {
    setPage((p) => Math.min(Math.max(p, 1), totalPages));
  }, [totalPages]);

  // optional: reset to first page when the list size changes
  useEffect(() => {
    setPage(1);
  }, [total, pageSize]);

  const pagedResidents = useMemo(() => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    const start = (safePage - 1) * pageSize;
    return residents.slice(start, start + pageSize);
  }, [residents, page, pageSize, totalPages]);

  return (
    <RequireAuth requiredRole="admin">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <AdminSidebarNav />
            </aside>

            <main className={styles.main}>
              <div className={styles.pageHeader}>
                <div>
                  <h1 className={styles.title}>Residents</h1>
                  <div className={styles.subTitle}>Create and manage resident login accounts (admin-only)</div>
                </div>
                
              </div>

              {/* Create resident */}
              <div className={styles.card}>
                <div className={styles.sectionTitle}>Create Resident Account</div>

                <form onSubmit={onCreateResident} className={styles.form}>
                  <div className={styles.field}>
                    <label>Flat</label>
                    <select
                      value={flatId}
                      onChange={(e) => setFlatId(e.target.value ? Number(e.target.value) : "")}
                      disabled={loadingFlats}
                    >
                      <option value="">Select flat</option>
                      {flats.map((f) => (
                        <option key={f.flat_id} value={f.flat_id}>
                          {f.flat_number}
                          {f.flat_type ? ` (${f.flat_type})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.grid2}>
                    <div className={styles.field}>
                      <label>Name</label>
                      <input value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className={styles.field}>
                      <label>Email</label>
                      <input value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label>Phone</label>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>

                  <div className={styles.grid2}>
                    <div className={styles.field}>
                      <label>Temporary password</label>
                      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() => {
                          const p = randomTempPassword();
                          setPassword(p);
                          setConfirm(p);
                        }}
                        style={{ marginTop: 10 }}
                      >
                        Generate
                      </button>
                    </div>
                    <div className={styles.field}>
                      <label>Confirm password</label>
                      <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                    </div>
                  </div>

                  {err && <div className={styles.error}>{err}</div>}
                  {msg && <div className={styles.success}>{msg}</div>}

                  <div className={styles.actionsRow}>
                    <button className={styles.primaryBtn} disabled={submitting}>
                      {submitting ? "Creating..." : "Create resident"}
                    </button>
                  </div>

                  <div className={styles.note}>
                    After creating an account, ask the resident to change their password in <code>/profile/password</code>.
                  </div>
                </form>
              </div>

              {/* Residents list */}
              <div className={styles.card}>
                <div className={styles.sectionTitle}>Residents List</div>

                {listErr && <div className={styles.error} style={{ marginBottom: 10 }}>{listErr}</div>}
                {loadingResidents ? (
                  <div className={styles.muted}>Loading residents...</div>
                ) : residents.length === 0 ? (
                  <div className={styles.muted}>No residents found.</div>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Flat</th>
                          <th style={{ width: 140 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedResidents.map((r) => (
                          <tr key={r.resident_id}>
                            <td>{r.resident_id}</td>
                            <td>{r.name}</td>
                            <td>{r.email}</td>
                            <td>{r.phone ?? "-"}</td>
                            <td>{r.flat_number}</td>
                            <td>
                              <button
                                type="button"
                                className={styles.dangerBtn}
                                disabled={deletingId === r.resident_id}
                                onClick={() => onDeleteResident(r.resident_id, r.name)}
                              >
                                {deletingId === r.resident_id ? "Deleting..." : "Delete"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
           
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-white/90">
                  Showing{" "}
                  <b>
                    {total === 0 ? 0 : (page - 1) * pageSize + 1}-
                    {Math.min(page * pageSize, total)}
                  </b>{" "}
                  of <b>{total}</b>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-sm text-white/90">
                    Page size{" "}
                    <select
                      className="ml-2 rounded-lg border border-white/20 bg-white/90 px-2 py-1 text-sm font-semibold text-slate-800 outline-none"
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    className="rounded-lg bg-white/90 px-3 py-2 text-sm font-bold text-slate-800 disabled:opacity-60"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    Prev
                  </button>

                  <div className="rounded-lg bg-white/10 px-3 py-2 text-sm font-bold text-white">
                    Page {page} / {totalPages}
                  </div>

                  <button
                    type="button"
                    className="rounded-lg bg-white/90 px-3 py-2 text-sm font-bold text-slate-800 disabled:opacity-60"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}