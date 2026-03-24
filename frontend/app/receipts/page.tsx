"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RequireAuth } from "../../components/RequireAuth";
import { SidebarNav } from "../../components/dashboard/sidebar/SidebarNav";
import styles from "./page.module.css";

import { useMyReceipts } from "../../hooks/useMyReceipts";
import { ReceiptsHeader } from "../../components/receipts/ReceiptsHeader";
import { ReceiptsSearchCard } from "../../components/receipts/ReceiptsSearchCard";
import { ReceiptsTable } from "../../components/receipts/ReceiptsTable";

export default function ReceiptsPage() {
  const searchParams = useSearchParams();
  const { receipts, loading, error } = useMyReceipts();

  const [query, setQuery] = useState("");

  const receiptNumberFromUrl = searchParams.get("receipt_number")?.trim() || "";

  const filteredReceipts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return receipts;

    return receipts.filter((r) => {
      return (
        String(r.receipt_number ?? "").toLowerCase().includes(q) ||
        String(r.flat_number ?? "").toLowerCase().includes(q)
      );
    });
  }, [receipts, query]);

  return (
    <RequireAuth requiredRole="resident">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <SidebarNav />
            </aside>

            <main className={styles.main}>
              <ReceiptsHeader />

              <ReceiptsSearchCard query={query} setQuery={setQuery} count={filteredReceipts.length} />

              {loading && <div className={styles.loading}>Loading...</div>}
              {error && <div className={styles.error}>{error}</div>}

              {!loading && !error && (
                <ReceiptsTable receipts={filteredReceipts} highlightReceiptNumber={receiptNumberFromUrl} />
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}