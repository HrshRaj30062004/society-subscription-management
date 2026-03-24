"use client";

import { Button } from "../../ui/Button";
import styles from "../dashboard.module.css";

export function DashboardHeader({ onLogout }: { onLogout: () => void }) {
  return (
    <div className={styles.header}>
      <h1 className={styles.title}>Dashboard</h1>
      <Button variant="primary" onClick={onLogout}>
        Logout
      </Button>
    </div>
  );
}
