"use client";

import styles from "./ui.module.css";

export function Tabs<T extends string>({
  value,
  items,
  onChange,
}: {
  value: T;
  items: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className={styles.tabsRow}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onChange(item.value)}
          className={[styles.tabButton, value === item.value ? styles.tabButtonActive : ""].join(" ")}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}