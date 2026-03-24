"use client";

import { RequireAuth } from "../../../components/RequireAuth";
import { AdminSidebarNav } from "../../../components/admin/AdminSidebarNav";
import styles from "./page.module.css";

import { useAdminProfilePage } from "../../../hooks/useAdminProfilePage";
import { ProfileHeader } from "../../../components/admin/profile/ProfileHeader";
import { ProfileDetailsCard } from "../../../components/admin/profile/ProfileDetailsCard";

export default function AdminProfilePage() {
  const p = useAdminProfilePage();

  
  const pw = p as any;

  return (
    <RequireAuth requiredRole="admin">
      <div className={styles.root}>
        <div className={styles.container}>
          <div className={styles.layoutGrid}>
            <aside className={styles.sidebar}>
              <AdminSidebarNav />
            </aside>

            <main className={styles.main}>
              <ProfileHeader onRefresh={p.refresh} />

              {p.loading && (
                <div className={styles.loadingContainer}>
                  <div className={styles.spinner} />
                  <p>Loading profile...</p>
                </div>
              )}

              {p.error && (
                <div className={styles.errorCard}>
                  <div className={styles.errorIcon}>⚠️</div>
                  <p>{p.error}</p>
                </div>
              )}

              {!p.loading && !p.error && (
                <div className={styles.cardsGrid}>
                  <ProfileDetailsCard
                    email={p.email}
                    name={p.name}
                    setName={p.setName}
                    phone={p.phone}
                    setPhone={p.setPhone}
                    saving={p.savingDetails}
                    onSave={p.saveDetails}
                    msg={p.detailsMsg}
                    err={p.detailsErr}
                  />
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}