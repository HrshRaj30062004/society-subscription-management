"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./SidebarNav.module.css";

export function SidebarNav() {
  const pathname = usePathname();

  const items = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "My Subscriptions", href: "/subscriptions" },
    { label: "Notifications", href: "/notifications" },
    { label: "Receipts", href: "/receipts" },
    { label: "Profile", href: "/profile" },
    { label: "Pay Now", href: "/pay-now" },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className={styles.sidebarBox}>
      <div className={styles.header}>
        <div className={styles.title}>Resident</div>
      </div>

      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={[styles.navItem, isActive(item.href) ? styles.navItemActive : ""].join(" ")}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}