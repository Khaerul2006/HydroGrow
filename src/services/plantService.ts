import { Plant, PlantStats } from "@/data/plants";
import { supabase } from "@/lib/supabase";

export const PAGE_SIZE = 30;

const TIMEOUT_MS = 8000;

// batalkan penantian jika jaringan terlalu lambat
const withTimeout = <T>(request: PromiseLike<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Waktu permintaan habis")), TIMEOUT_MS);
    request.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error) => { clearTimeout(timer); reject(error); },
    );
  });

export const fetchPlants = async (page: number, condition: string): Promise<Plant[]> => {
  const from = page * PAGE_SIZE;
  let query = supabase
    .from("plants")
    .select("id, name, batch, quantity, condition, emoji")
    .order("id", { ascending: true })
    .range(from, from + PAGE_SIZE - 1);

  if (condition !== "Semua") query = query.eq("condition", condition);

  const { data, error } = await withTimeout(query);
  if (error) throw new Error(error.message);
  return data as Plant[];
};

export const fetchPlantStats = async (): Promise<PlantStats> => {
  const { data, error } = await withTimeout(supabase.rpc("plant_stats").single());
  if (error) throw new Error(error.message);
  return data as PlantStats;
};

export const waterPlantById = async (id: number): Promise<void> => {
  const { data, error } = await withTimeout(
    supabase.from("plants").update({ condition: "Sehat" }).eq("id", id).select("id"),
  );
  if (error) throw new Error(error.message);
  // RLS menolak tanpa error: 0 baris berubah
  if (!data?.length) throw new Error("Hanya admin yang boleh menyiram");
};