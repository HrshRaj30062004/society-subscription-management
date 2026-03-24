"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { clearAuth } from "../lib/auth";

export type Flat = {
  flat_id: number;
  flat_number: string;
  block: string | null;
  flat_type: string | null;
  occupancy_status: string | null;
};

type SortKey = "flat_number" | "block" | "flat_type" | "occupancy_status";
type SortDir = "asc" | "desc";

function norm(v: any) {
  return String(v ?? "").trim().toLowerCase();
}

export function useAdminFlats() {
  const router = useRouter();

  const [flats, setFlats] = useState<Flat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("flat_number");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  async function load() {
    try {
      setLoading(true);
      setError(null);

      const res = await apiFetch<Flat[]>("/flats", { auth: true });
      setFlats(Array.isArray(res) ? res : []);
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
        router.replace("/admin/login");
        return;
      }
      setError(e?.message ?? "Failed to load flats");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredSorted = useMemo(() => {
    const query = norm(q);

    const filtered = query
      ? flats.filter((f) => {
          const hay = [
            f.flat_number,
            f.block,
            f.flat_type,
            f.occupancy_status,
            String(f.flat_id),
          ]
            .map(norm)
            .join(" ");
          return hay.includes(query);
        })
      : flats;

    const dir = sortDir === "asc" ? 1 : -1;

    const sorted = [...filtered].sort((a, b) => {
      const av = norm((a as any)[sortKey]);
      const bv = norm((b as any)[sortKey]);

      // flat_number sometimes is numeric-like; attempt numeric compare first
      if (sortKey === "flat_number") {
        const an = Number(av);
        const bn = Number(bv);
        if (Number.isFinite(an) && Number.isFinite(bn) && an !== bn) return (an - bn) * dir;
      }

      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });

    return sorted;
  }, [flats, q, sortKey, sortDir]);

  const total = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const paged = useMemo(() => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    const start = (safePage - 1) * pageSize;
    return filteredSorted.slice(start, start + pageSize);
  }, [filteredSorted, page, totalPages]);

  useEffect(() => {
    // reset to first page when query/sort changes
    setPage(1);
  }, [q, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  async function createFlat(input: { flat_number: string; block: string; flat_type: string }) {
    try {
      await apiFetch("/flats", {
        method: "POST",
        auth: true,
        body: JSON.stringify(input),
      });
      await load();
      return { ok: true as const };
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
        router.replace("/admin/login");
        return { ok: false as const, message: "Unauthorized" };
      }
      return { ok: false as const, message: e?.message ?? "Failed to create flat" };
    }
  }

  async function updateFlat(
    flat_id: number,
    input: { flat_number: string; block: string; flat_type: string; occupancy_status: string }
  ) {
    try {
      await apiFetch(`/flats/${flat_id}`, {
        method: "PUT",
        auth: true,
        body: JSON.stringify(input),
      });
      await load();
      return { ok: true as const };
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
        router.replace("/admin/login");
        return { ok: false as const, message: "Unauthorized" };
      }
      return { ok: false as const, message: e?.message ?? "Failed to update flat" };
    }
  }

  async function deleteFlat(flat_id: number) {
    try {
      await apiFetch(`/flats/${flat_id}`, {
        method: "DELETE",
        auth: true,
      });
      await load();
      return { ok: true as const };
    } catch (e: any) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
        router.replace("/admin/login");
        return { ok: false as const, message: "Unauthorized" };
      }
      return { ok: false as const, message: e?.message ?? "Failed to delete flat" };
    }
  }

  return {
    flats,
    loading,
    error,

    q,
    setQ,

    sortKey,
    sortDir,
    toggleSort,

    page,
    setPage,
    pageSize,
    total,
    totalPages,
    paged,

    refresh: load,

    createFlat,
    updateFlat,
    deleteFlat,
  };
}