import AsyncStorage from "@react-native-async-storage/async-storage";

import { Plant, PlantStats } from "@/data/plants";
import { fetchPlantStats } from "@/services/plantService";

// cache dipisah per akun agar data tidak tertukar setelah logout
const plantsKey = (userId: string) => `hydrogrow-plants:${userId}`;
const statsKey = (userId: string) => `hydrogrow-stats:${userId}`;

export type CachedPlants = { plants: Plant[]; savedAt: string };

export const readPlants = async (userId: string): Promise<CachedPlants | null> => {
  try {
    const raw = await AsyncStorage.getItem(plantsKey(userId));
    return raw ? (JSON.parse(raw) as CachedPlants) : null;
  } catch {
    return null;
  }
};

// replace = true: ganti isi cache, false: gabungkan berdasarkan id
export const savePlants = async (userId: string, rows: Plant[], replace: boolean) => {
  try {
    const old = replace ? [] : ((await readPlants(userId))?.plants ?? []);
    const byId = new Map([...old, ...rows].map((p) => [p.id, p]));
    const data: CachedPlants = {
      plants: [...byId.values()].sort((a, b) => a.id - b.id),
      savedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(plantsKey(userId), JSON.stringify(data));
  } catch {
    // gagal menyimpan cache tidak boleh mengganggu data online
  }
};

export const patchCachedPlant = async (userId: string, id: number, patch: Partial<Plant>) => {
  const cached = await readPlants(userId);
  if (!cached) return;
  const plants = cached.plants.map((p) => (p.id === id ? { ...p, ...patch } : p));
  await AsyncStorage.setItem(plantsKey(userId), JSON.stringify({ ...cached, plants }));
};

// network first, cache fallback untuk statistik dashboard
export const fetchStatsWithCache = async (userId: string): Promise<PlantStats> => {
  try {
    const stats = await fetchPlantStats();
    AsyncStorage.setItem(statsKey(userId), JSON.stringify(stats)).catch(() => {});
    return stats;
  } catch (e) {
    const raw = await AsyncStorage.getItem(statsKey(userId));
    if (raw) return JSON.parse(raw) as PlantStats;
    throw e;
  }
};