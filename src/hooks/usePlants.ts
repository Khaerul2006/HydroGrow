import { useCallback, useEffect, useRef, useState } from "react";

import { Plant } from "@/data/plants";
import { fetchPlants, PAGE_SIZE } from "@/services/plantService";

export function usePlants(filter: string = "Semua") {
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
      page.current += 1;
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e instanceof Error ? e.message : "Gagal memuat data");
    } finally {
      if (id === requestId.current) {
        busy.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [filter]);

  useEffect(() => { load(true); }, [load]);

  const loadMore = useCallback(() => {
    if (hasMore && !busy.current) load(false);
  }, [hasMore, load]);

  const updatePlant = useCallback((id: number, patch: Partial<Plant>) => {
    setPlants((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  return { plants, loading, loadingMore, hasMore, error, loadMore, refresh: () => load(true), updatePlant };
}