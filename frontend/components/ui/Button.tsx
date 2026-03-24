"use client";

import type { ButtonHTMLAttributes } from "react";
import styles from "./ui.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "soft";
  fullWidth?: boolean;
};

export function Button({ variant = "soft", fullWidth = false, className = "", ...props }: Props) {
  const v = variant === "primary" ? styles.btnPrimary : styles.btnSoft;

  return (
    <button
      {...props}
      className={[styles.btnBase, v, fullWidth ? styles.btnFullWidth : "", className].join(" ")}
    />
  );
}