"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RequireAuth } from "../../components/RequireAuth";
import { SidebarNav } from "../../components/dashboard/sidebar/SidebarNav";
import { apiFetch } from "../../lib/api";
import { clearAuth } from "../../lib/auth";
import styles from "./page.module.css";

type NotificationItem = {
  notification_id: number;
  title: string;
  message: string;
  created_at: string;
};

type NotificationsResponse = { success?: boolean; data?: NotificationItem[] } | NotificationItem[];

export default function NotificationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const total = items.length;

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / pageSize)),
    [total, pageSize],
  );

  useEffect(() => {
    setPage((p) => Math.min(Math.max(p, 1), totalPages));
  }, [totalPages]);

  useEffect(() => {
    setPage(1);
  }, [total, pageSize]);

  const pagedItems = useMemo(() => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize, totalPages]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await apiFetch<NotificationsResponse>("/notifications", { auth: true });
        const list = Array.isArray(res) ? res : Array.isArray(res.data) ? res.data : [];
        if (mounted) setItems(list);
      } catch (e: any) {
        if (e?.status === 401) {
          clearAuth("resident");
          router.replace("/login");
          return;
        }
        if (mounted) setError(e?.message ?? "Failed to load notifications");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [router]);

  return (
    <RequireAuth requiredRole="resident">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <SidebarNav />
            </aside>

            <main className={styles.main}>
              <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Notifications</h1>
                <Link href="/dashboard" className={styles.backLink}>
                  Dashboard
                </Link>
              </div>

              {loading && <div className={styles.loading}>Loading...</div>}
              {error && <div className={styles.error}>{error}</div>}

              {!loading && !error && (
                <>
                  <div className={styles.list}>
                    {pagedItems.map((n) => (
                      <div key={n.notification_id} className={styles.item}>
                        <div className={styles.itemRow}>
                          <div>
                            <div className={styles.itemTitle}>{n.title}</div>
                            <div className={styles.itemMessage}>{n.message}</div>
                          </div>
                          <div className={styles.itemTime}>{new Date(n.created_at).toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {total > pageSize && (
                    <div className={styles.pager}>
                      <div className={styles.pagerInfo}>
                        Showing{" "}
                        <b>
                          {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, total)}
                        </b>{" "}
                        of <b>{total}</b>
                      </div>

                      <div className={styles.pagerRight}>
                        <label className={styles.pagerLabel}>
                          Page size
                          <select
                            className={styles.pagerSelect}
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                          </select>
                        </label>

                        <button
                          type="button"
                          className={styles.pagerBtn}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page <= 1}
                        >
                          Prev
                        </button>

                        <div className={styles.pagerPage}>
                          Page {page} / {totalPages}
                        </div>

                        <button
                          type="button"
                          className={styles.pagerBtn}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          disabled={page >= totalPages}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}