"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./AdminSidebarNav.module.css";

const items = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/flats", label: "Flats" },
  { href: "/admin/residents", label: "Residents" }, // ✅ admin-only resident onboarding
  { href: "/admin/subscriptions", label: "Subscription Plans" },
  { href: "/admin/monthly-records", label: "Monthly Records" },
  { href: "/admin/payment-entry", label: "Payment Entry" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/profile", label: "Profile" },
];

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.sidebarBox}>
      {items.map((it) => {
        const active = pathname === it.href;
        return (
          <Link
            key={it.href}
            href={it.href}
            className={[styles.navItem, active ? styles.navItemActive : ""].filter(Boolean).join(" ")}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}