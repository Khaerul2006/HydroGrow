import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";

import PlantPhoto from "@/components/PlantPhoto";
import { useTheme } from "@/context/ThemeContext";

export default function DetailScreen() {
  const { styles } = useTheme();

  // useLocalSearchParams() -> ambil data yang dikirim lewat router.push()
  const { id, name, quantity, condition, emoji, batch } = useLocalSearchParams<{
    id: string;
    batch: string;
    name: string;
    quantity: string;
    condition: string;
    emoji: string;
  }>();

  return (
    <ScrollView contentContainerStyle={[styles.detailContainer, { flex: 0, flexGrow: 1 }]}>
      <Text style={styles.detailEmoji}>{emoji}</Text>
      <Text style={styles.detailName}>{name}</Text>
      <Text style={styles.detailText}>{batch}</Text>
      <Text style={styles.detailText}>Jumlah: {quantity} tanaman</Text>
      <Text style={styles.detailText}>Kondisi: {condition}</Text>

      {!!id && <PlantPhoto plantId={id} />}

      {/* router.back() -> kembali ke halaman sebelumnya */}
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Kembali</Text>
      </Pressable>
    </ScrollView>
  );
}