"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RequireAuth } from "../../../components/RequireAuth";
import { apiFetch } from "../../../lib/api";
import { clearAuth } from "../../../lib/auth";

type ProfileResponse = {
  success: boolean;
  data: { phone: string | null };
};

type UpdateProfileResponse = {
  success?: boolean;
  message?: string;
};

export default function ChangePhonePage() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [prefillLoading, setPrefillLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await apiFetch<ProfileResponse>("/auth/profile", { auth: true });
        if (mounted) setPhone(res.data.phone ?? "");
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          clearAuth();
          router.replace("/login");
          return;
        }
      } finally {
        if (mounted) setPrefillLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setSaving(true);

    try {
      const res = await apiFetch<UpdateProfileResponse>("/auth/profile", {
        method: "PUT",
        auth: true,
        body: JSON.stringify({ phone }),
      });

      setMsg(res?.message ?? "Phone updated");
    } catch (e: any) {
      if (e?.status === 401) {
        clearAuth("resident");
        router.replace("/login");
        return;
      }
      setErr(e?.message ?? "Failed to update phone");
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
              <h1 className="text-xl font-semibold text-zinc-900">Change Phone</h1>
              <Link href="/profile" className="text-sm text-zinc-700 hover:underline">
                Back to Profile
              </Link>
            </div>

            <form onSubmit={onSubmit} className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3">
              <div>
                <label className="block text-sm text-zinc-700">Phone</label>
                <input
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/5"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setMsg(null);
                    setErr(null);
                  }}
                  placeholder={prefillLoading ? "Loading..." : "e.g. 9876543210"}
                  disabled={prefillLoading}
                />
              </div>

              {err && <div className="text-sm text-red-600">{err}</div>}
              {msg && <div className="text-sm text-emerald-700">{msg}</div>}

              <button
                disabled={saving || prefillLoading || !phone.trim()}
                className="rounded-xl bg-zinc-900 px-3 py-2 text-sm text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </form>
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}