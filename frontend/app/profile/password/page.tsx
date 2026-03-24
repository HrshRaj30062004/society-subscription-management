"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RequireAuth } from "../../../components/RequireAuth";
import { apiFetch } from "../../../lib/api";
import { clearAuth } from "../../../lib/auth";

type UpdatePasswordResponse = {
  success?: boolean;
  message?: string;
};

export default function ChangePasswordPage() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setSaving(true);

    try {
      const res = await apiFetch<UpdatePasswordResponse>("/auth/profile/password", {
        method: "PUT",
        auth: true,
        body: JSON.stringify({
          old_password: currentPassword,
          new_password: newPassword,
        }),
      });

      setMsg(res?.message ?? "Password updated");
      setCurrentPassword("");
      setNewPassword("");
    } catch (e: any) {
      if (e?.status === 401) {
        clearAuth("resident");
        router.replace("/login");
        return;
      }
      setErr(e?.message ?? "Failed to update password");
    } finally {
      setSaving(false);
    }
  }

  return (
    <RequireAuth requiredRole="resident">
      <div className="min-h-screen bg-zinc-50">
        <div className="mx-auto w-full max-w-2xl p-6">
          <main className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-xl font-semibold text-zinc-900">Change Password</h1>
              <Link href="/profile" className="text-sm text-zinc-700 hover:underline">
                Back to Profile
              </Link>
            </div>

            <form onSubmit={onSubmit} className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3">
              <div>
                <label className="block text-sm text-zinc-700">Current Password</label>
                <input
                  type="password"
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/5"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setMsg(null);
                    setErr(null);
                  }}
                  autoComplete="current-password"
                />
              </div>

              <div>
                <label className="block text-sm text-zinc-700">New Password</label>
                <input
                  type="password"
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/5"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setMsg(null);
                    setErr(null);
                  }}
                  autoComplete="new-password"
                />
              </div>

              {err && <div className="text-sm text-red-600">{err}</div>}
              {msg && <div className="text-sm text-emerald-700">{msg}</div>}

              <button
                disabled={saving || !currentPassword || !newPassword}
                className="rounded-xl bg-zinc-900 px-3 py-2 text-sm text-white disabled:opacity-60"
              >
                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}