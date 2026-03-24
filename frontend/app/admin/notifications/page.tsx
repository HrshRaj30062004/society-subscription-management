"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import styles from "./page.module.css";
import { apiFetch } from "../../../lib/api";
import { clearAuth } from "../../../lib/auth";

type NotificationItem = {
  notification_id: number;
  title: string;
  message: string;
  created_at: string;
};

type NotificationsListResponse =
  | NotificationItem[]
  | { success?: boolean; data?: NotificationItem[] };

export default function AdminNotificationsPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  // ✅ pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5); // was 10

  const total = items.length;
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / pageSize)),
    [total, pageSize],
  );

  // clamp page when list/pageSize changes
  useEffect(() => {
    setPage((p) => Math.min(Math.max(p, 1), totalPages));
  }, [totalPages]);

  // optional: reset to first page after reloading list
  useEffect(() => {
    setPage(1);
  }, [total, pageSize]);

  const pagedItems = useMemo(() => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize, totalPages]);

  async function loadList() {
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<NotificationsListResponse>("/notifications", { auth: true });
      const list = Array.isArray(res) ? res : Array.isArray(res.data) ? res.data : [];
      setItems(list);
    } catch (e: any) {
      if (e?.status === 401) {
        clearAuth("admin");
        router.replace("/admin/login");
        return;
      }
      setError(e?.message ?? "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadList();
  }, []);

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    setSendError(null);
    setSending(true);

    try {
      await apiFetch("/notifications", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ title, message }),
      });

      setTitle("");
      setMessage("");
      await loadList();
    } catch (e: any) {
      if (e?.status === 401) {
        clearAuth("admin");
        router.replace("/admin/login");
        return;
      }
      setSendError(e?.message ?? "Failed to send notification");
    } finally {
      setSending(false);
    }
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
              <div className={styles.pageHeader}>
                <h1 className={styles.title}>Notifications</h1>
              </div>

              <form onSubmit={onSend} className={styles.card}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#4a5568', marginBottom: '6px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                      Title
                    </label>
                    <input
                      className={styles.input}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Payment Reminder"
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#4a5568', marginBottom: '6px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                      Message
                    </label>
                    <textarea
                      className={styles.textarea}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please pay before 10th..."
                      required
                    />
                  </div>

                  {sendError && <div className={styles.error}>{sendError}</div>}

                  <button
                    disabled={sending || !title.trim() || !message.trim()}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '10px',
                      border: 0,
                      background: sending || !title.trim() || !message.trim() 
                        ? 'rgba(102, 126, 234, 0.6)' 
                        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: sending || !title.trim() || !message.trim() ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0 6px 18px rgba(102, 126, 234, 0.3)',
                      letterSpacing: '0.4px',
                    }}
                  >
                    {sending ? '⏳ Sending...' : '✉️ Send Notification'}
                  </button>
                </div>
              </form>

              <div className={styles.card}>
                <div style={{ fontSize: '16px', fontWeight: '800', color: '#1a202c', marginBottom: '16px', letterSpacing: '-0.5px' }}>
                  📨 Recent Notifications
                </div>

                {loading && <div style={{ padding: '16px', color: '#718096', textAlign: 'center', fontSize: '14px' }}>⏳ Loading...</div>}
                {error && <div style={{ padding: '16px', fontSize: '13px', color: '#c53030', background: 'linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%)', borderRadius: '10px', border: '2px solid #f56565' }}>⚠️ {error}</div>}

                {!loading && !error && (
                  <>
                    {items.length === 0 ? (
                      <div style={{ padding: '24px', textAlign: 'center', color: '#a0aec0', fontSize: '14px', fontWeight: '500' }}>
                        📭 No notifications yet.
                      </div>
                    ) : (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                          {pagedItems.map((n, idx) => (
                            <div
                              key={n.notification_id}
                              style={{
                                padding: "14px 0",
                                borderBottom: idx < pagedItems.length - 1 ? "1px solid #e0e6ed" : "none",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "flex-start",
                                  justifyContent: "space-between",
                                  gap: "12px",
                                }}
                              >
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontWeight: "700", color: "#1a202c", fontSize: "14px" }}>
                                    {n.title}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "13px",
                                      color: "#4a5568",
                                      marginTop: "6px",
                                      lineHeight: "1.5",
                                    }}
                                  >
                                    {n.message}
                                  </div>
                                </div>
                                <div style={{ fontSize: "11px", color: "#a0aec0", whiteSpace: "nowrap", fontWeight: "500" }}>
                                  {new Date(n.created_at).toLocaleString()}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* ✅ Pagination controls */}
                        <div
                          style={{
                            marginTop: 14,
                            paddingTop: 12,
                            borderTop: "1px solid #edf2f7",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 10,
                            flexWrap: "wrap",
                          }}
                        >
                          <div style={{ fontSize: 13, color: "#4a5568", fontWeight: 600 }}>
                            Showing{" "}
                            <b>
                              {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, total)}
                            </b>{" "}
                            of <b>{total}</b>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <label style={{ fontSize: 13, color: "#4a5568", fontWeight: 600 }}>
                              Page size{" "}
                              <select
                                value={pageSize}
                                onChange={(e) => setPageSize(Number(e.target.value))}
                                style={{
                                  marginLeft: 6,
                                  padding: "6px 10px",
                                  borderRadius: 10,
                                  border: "2px solid #e0e6ed",
                                  background: "#f8fafb",
                                  fontWeight: 700,
                                  color: "#1a202c",
                                }}
                              >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                              </select>
                            </label>

                            <button
                              type="button"
                              onClick={() => setPage((p) => Math.max(1, p - 1))}
                              disabled={page <= 1}
                              style={{
                                padding: "8px 12px",
                                borderRadius: 10,
                                border: "2px solid #e0e6ed",
                                background: "white",
                                fontWeight: 800,
                                color: "#1a202c",
                                opacity: page <= 1 ? 0.6 : 1,
                                cursor: page <= 1 ? "not-allowed" : "pointer",
                              }}
                            >
                              Prev
                            </button>

                            <div style={{ fontSize: 13, fontWeight: 800, color: "#4a5568" }}>
                              Page {page} / {totalPages}
                            </div>

                            <button
                              type="button"
                              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                              disabled={page >= totalPages}
                              style={{
                                padding: "8px 12px",
                                borderRadius: 10,
                                border: "2px solid #e0e6ed",
                                background: "white",
                                fontWeight: 800,
                                color: "#1a202c",
                                opacity: page >= totalPages ? 0.6 : 1,
                                cursor: page >= totalPages ? "not-allowed" : "pointer",
                              }}
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}