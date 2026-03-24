"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

type AdminMe = {
  admin_id?: number;
  name?: string;
  email?: string;
  phone?: string;
  username?: string;
  created_at?: string;
  [k: string]: any;
};

const API = {
  me: "/admins/profile",
  updateMe: "/admins/profile",
  changePassword: "/admins/profile/password",
};

export function useAdminProfilePage() {
  const router = useRouter();

  const [me, setMe] = useState<AdminMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsMsg, setDetailsMsg] = useState<string | null>(null);
  const [detailsErr, setDetailsErr] = useState<string | null>(null);

  const [changingPwd, setChangingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const email = useMemo(() => me?.email ?? "", [me]);

  function handleAuthError(e: any) {
    if (e?.status === 401 || e?.status === 403) {
      clearAuth();
      router.replace("/admin/login");
      return true;
    }
    return false;
  }

  async function load() {
    try {
      setLoading(true);
      setError(null);

      const res = await apiFetch<AdminMe>(API.me, { auth: true });
      setMe(res ?? null);

      setName(String(res?.name ?? ""));
      setPhone(String(res?.phone ?? ""));
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setError(e?.message ?? "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();

  }, []);

  async function saveDetails() {
    setDetailsMsg(null);
    setDetailsErr(null);

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
    };

    setSavingDetails(true);
    try {
      const updated = await apiFetch<any>(API.updateMe, {
        method: "PUT", 
        auth: true,
        body: JSON.stringify({
          name: payload.name,
          phone: payload.phone,
        }),
      });

      setMe((prev) => ({ ...(prev ?? {}), ...(updated ?? payload) }));
      setDetailsMsg("Profile updated.");
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setDetailsErr(e?.message ?? "Failed to update profile");
    } finally {
      setSavingDetails(false);
    }
  }

  async function changePassword(oldPassword: string, newPassword: string, confirm: string) {
    setPwdMsg(null);
    setPwdErr(null);

    if (!oldPassword || !newPassword) {
      setPwdErr("Please fill all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setPwdErr("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirm) {
      setPwdErr("New password and confirmation do not match.");
      return;
    }

    setChangingPwd(true);
    try {
      await apiFetch(API.changePassword, {
        method: "PUT", 
        auth: true,
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
      });

      setPwdMsg("Password changed successfully.");
    } catch (e: any) {
      if (handleAuthError(e)) return;
      setPwdErr(e?.message ?? "Failed to change password");
    } finally {
      setChangingPwd(false);
    }
  }

  return {
    me,
    loading,
    error,
    refresh: load,

    name,
    setName,
    phone,
    setPhone,
    email,

    savingDetails,
    detailsMsg,
    detailsErr,
    saveDetails,

    changingPwd,
    pwdMsg,
    pwdErr,
    changePassword,
  };
}