"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setAuth } from "../../../../lib/auth";

export default function AdminAuthCallbackPage() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      router.replace("/admin/login");
      return;
    }
    setAuth(token, "admin");
    router.replace("/admin/dashboard");
  }, [params, router]);

  return null;
}