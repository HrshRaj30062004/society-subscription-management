"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

type ProfileResponse = {
  success: boolean;
  data: {
    resident_id: number;
    name: string | null;
    email: string;
    phone: string | null;
  };
};

export function useProfile() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileResponse["data"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await apiFetch<ProfileResponse>("/auth/profile", { auth: true });
        if (mounted) setProfile(res.data);
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          clearAuth();
          router.replace("/login");
          return;
        }
        if (mounted) setError(e?.message ?? "Failed to load profile");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [router]);

  return { profile, loading, error };
}