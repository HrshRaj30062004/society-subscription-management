"use client";

import { useState } from "react";
import styles from "./ProfileDetailsCard.module.css";

interface ProfileDetailsCardProps {
  email: string;
  name: string;
  setName: (name: string) => void;
  phone: string;
  setPhone: (phone: string) => void;
  saving: boolean;
  onSave: () => void;
  msg: string | null;
  err: string | null;
}

export function ProfileDetailsCard({
  email,
  name,
  setName,
  phone,
  setPhone,
  saving,
  onSave,
  msg,
  err,
}: ProfileDetailsCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onSave();
    setIsEditing(false);
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Personal Information</h2>
          <p className={styles.subtitle}>Update your profile details</p>
        </div>
        {!isEditing && (
          <button
            className={styles.editBtn}
            onClick={() => setIsEditing(true)}
          >
            Edit
          </button>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.field}>
          <label className={styles.label}>Email Address</label>
          <div className={styles.staticValue}>{email}</div>
          <p className={styles.hint}>Email cannot be changed</p>
        </div>

        <div className={styles.divider} />

        <div className={styles.field}>
          <label className={styles.label}>Full Name</label>
          {isEditing ? (
            <input
              type="text"
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />
          ) : (
            <div className={styles.value}>{name || "—"}</div>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Phone Number</label>
          {isEditing ? (
            <input
              type="tel"
              className={styles.input}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
            />
          ) : (
            <div className={styles.value}>{phone || "—"}</div>
          )}
        </div>
      </div>

      {isEditing && (
        <div className={styles.actions}>
          <button
            className={styles.cancelBtn}
            onClick={() => setIsEditing(false)}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className={styles.saveBtn}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}

      {msg && <div className={styles.successMsg}>✓ {msg}</div>}
      {err && <div className={styles.errorMsg}>⚠ {err}</div>}
    </div>
  );
}