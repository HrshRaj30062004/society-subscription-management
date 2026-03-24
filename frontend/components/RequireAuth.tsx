"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { decodeJwtPayload, getToken, type AppRole } from "../lib/auth";

export function RequireAuth({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: AppRole;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // With role-specific token storage, requiredRole should be used to pick the right token.
    if (!requiredRole) {
      setAllowed(true);
      setChecked(true);
      return;
    }

    const token = getToken(requiredRole);
    if (!token) {
      setAllowed(false);
      setChecked(true);
      router.replace(requiredRole === "admin" ? "/admin/login" : "/login");
      return;
    }

    const payload = decodeJwtPayload(token);
    const jwtRole = payload?.role as AppRole | undefined;

    // If token exists but role claim doesn't match, don't clear storage; just route to correct login.
    if (jwtRole && jwtRole !== requiredRole) {
      setAllowed(false);
      setChecked(true);
      router.replace(requiredRole === "admin" ? "/admin/login" : "/login");
      return;
    }

    setAllowed(true);
    setChecked(true);
  }, [router, requiredRole]);

  if (!checked) return null;
  if (!allowed) return null;

  return <>{children}</>;
}