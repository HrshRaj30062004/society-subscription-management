"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RequireAuth } from "../../components/RequireAuth";
import { SidebarNav } from "../../components/dashboard/sidebar/SidebarNav";
import { clearAuth } from "../../lib/auth";
import { useProfile } from "../../hooks/useProfile";
import styles from "./page.module.css";

export default function ProfilePage() {
  const router = useRouter();
  const { profile, loading, error } = useProfile();

  function logout() {
    clearAuth();
    router.replace("/login");
  }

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
                <div>
                  <h1 className={styles.title}>Profile</h1>
                  <div className={styles.subtitle}>
                    {profile?.email ? `Signed in as ${profile.email}` : "Signed in"}
                  </div>
                </div>

                <div className={styles.actions}>
                  <Link href="/dashboard" className={styles.linkButton}>
                    Dashboard
                  </Link>
                  <button onClick={logout} className={styles.primaryButton}>
                    Logout
                  </button>
                </div>
              </div>

              {loading && <div className={styles.loading}>Loading...</div>}
              {error && <div className={styles.error}>{error}</div>}

              {!loading && !error && profile && (
                <div className={styles.card}>
                  <h2 className={styles.cardTitle}>Account Details</h2>

                  <div className={styles.detailsGrid}>
                    <div className={styles.detailBox}>
                      <div className={styles.detailLabel}>Name</div>
                      <div className={styles.detailValue}>{profile.name ?? "-"}</div>
                    </div>

                    <div className={styles.detailBox}>
                      <div className={styles.detailLabel}>Email</div>
                      <div className={styles.detailValue}>{profile.email}</div>
                    </div>

                    <div className={styles.detailBox}>
                      <div className={styles.detailLabel}>Phone</div>
                      <div className={styles.detailValue}>{profile.phone ?? "-"}</div>
                    </div>

                    <div className={styles.detailBox}>
                      <div className={styles.detailLabel}>Password</div>
                      <div className={styles.detailValue}>••••••••</div>
                    </div>
                  </div>

                  <div className={styles.footerActions}>
                    <Link href="/profile/phone" className={styles.linkButton}>
                      Change Phone
                    </Link>
                    <Link href="/profile/password" className={styles.linkButton}>
                      Change Password
                    </Link>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}