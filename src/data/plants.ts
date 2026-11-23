export type Plant = {
  id: number;
  name: string;
  batch: string;
  quantity: number;
  condition: string;
  emoji: string;
};

export type PlantStats = {
  total_quantity: number;
  attention_count: number;
  total_rows: number;
};

export const getConditionColor = (condition: string) => {
  if (condition === "Sehat") return "#16a34a";
  return "#f59e0b";
};