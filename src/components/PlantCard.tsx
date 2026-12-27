import { router } from "expo-router";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { getConditionColor, Plant } from "@/data/plants";

function PlantCard({ plant, onWater }: { plant: Plant; onWater?: (id: number) => void }) {
  const { styles } = useTheme();

  return (
    <Pressable
      style={styles.plantCard}
      onPress={() =>
        router.push({
          pathname: "/detail",
          params: {
            id: String(plant.id),
            name: plant.name,
            quantity: String(plant.quantity),
            condition: plant.condition,
            emoji: plant.emoji,
            batch: plant.batch,
          },
        })
      }
    >
      <Text style={styles.plantEmoji}>{plant.emoji}</Text>
      <View style={styles.plantInfo}>
        <Text style={styles.plantName}>{plant.name}</Text>
        <Text style={styles.plantQuantity}>{plant.batch}</Text>
        <Text style={styles.plantQuantity}>{plant.quantity} tanaman</Text>
        <Text style={[styles.condition, { color: getConditionColor(plant.condition) }]}>
          ● {plant.condition}
        </Text>
      </View>
      {onWater && plant.condition !== "Sehat" && (
        <Pressable style={styles.waterButton} onPress={() => onWater(plant.id)}>
          <Text style={styles.waterButtonText}>Siram</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

export default memo(PlantCard);