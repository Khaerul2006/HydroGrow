import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { Plant } from "@/data/plants";
import { patchCachedPlant, readPlants, savePlants } from "@/services/plantCache";
import { fetchPlants, PAGE_SIZE } from "@/services/plantService";

export function usePlants(filter: string = "Semua") {
  const userId = useAuth().user?.id ?? "";
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const page = useRef(0);
  const busy = useRef(false);
  const requestId = useRef(0);

  const load = useCallback(async (reset: boolean) => {
    if (busy.current && !reset) return;
    busy.current = true;
    const id = ++requestId.current;

    if (reset) {
      page.current = 0;
      setLoading(true);
      setHasMore(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    try {
      const rows = await fetchPlants(page.current, filter);
      if (id !== requestId.current) return;
      setPlants((prev) => (reset ? rows : [...prev, ...rows]));
      setHasMore(rows.length === PAGE_SIZE);
      setCachedAt(null);
      savePlants(userId, rows, filter === "Semua" && page.current === 0);
      page.current += 1;
    } catch (e) {
      if (id !== requestId.current) return;
      const message = e instanceof Error ? e.message : "Gagal memuat data";
      // stop infinite scroll; tarik layar ke bawah untuk mencoba lagi
      setHasMore(false);
      if (!reset) {
        setError(message);
        return;
      }
      const cached = await readPlants(userId);
      if (id !== requestId.current) return;
      if (cached) {
        setPlants(cached.plants.filter((p) => filter === "Semua" || p.condition === filter));
        setCachedAt(cached.savedAt);
      } else {
        setPlants([]);
        setCachedAt(null);
        setError(message);
      }
    } finally {
      if (id === requestId.current) {
        busy.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [filter, userId]);

  useEffect(() => { load(true); }, [load]);

  const loadMore = useCallback(() => {
    if (hasMore && !busy.current) load(false);
  }, [hasMore, load]);

  const updatePlant = useCallback((id: number, patch: Partial<Plant>) => {
    setPlants((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    patchCachedPlant(userId, id, patch).catch(() => {});
  }, [userId]);

  return { plants, loading, loadingMore, hasMore, error, cachedAt, loadMore, refresh: () => load(true), updatePlant };
}