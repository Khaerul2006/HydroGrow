import { Plant, PlantStats } from "@/data/plants";
import { supabase } from "@/lib/supabase";

export const PAGE_SIZE = 30;

export const fetchPlants = async (page: number, condition: string): Promise<Plant[]> => {
  const from = page * PAGE_SIZE;
  let query = supabase
    .from("plants")
    .select("id, name, batch, quantity, condition, emoji")
    .order("id", { ascending: true })
    .range(from, from + PAGE_SIZE - 1);

  if (condition !== "Semua") query = query.eq("condition", condition);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Plant[];
};

export const fetchPlantStats = async (): Promise<PlantStats> => {
  const { data, error } = await supabase.rpc("plant_stats").single();
  if (error) throw new Error(error.message);
  return data as PlantStats;
};

export const waterPlantById = async (id: number): Promise<void> => {
  const { error } = await supabase.from("plants").update({ condition: "Sehat" }).eq("id", id);
  if (error) throw new Error(error.message);
};