import { ActivityIndicator, FlatList, Text, View } from "react-native";

import PlantCard from "@/components/PlantCard";
import { useTheme } from "@/context/ThemeContext";
import { usePlants } from "@/hooks/usePlants";

export default function TanamanScreen() {
  const { styles } = useTheme();
  const { plants, loading, loadingMore, error, loadMore } = usePlants();

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={plants}
      keyExtractor={(p) => String(p.id)}
      renderItem={({ item }) => <PlantCard plant={item} />}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={<Text style={styles.sectionTitle}>Daftar Tanaman</Text>}
      ListEmptyComponent={
        loading ? <ActivityIndicator color="#16a34a" /> : (
          <Text style={styles.emptyText}>{error ?? "Tidak ada tanaman."}</Text>
        )
      }
      ListFooterComponent={<View>{loadingMore && <ActivityIndicator color="#16a34a" />}</View>}
    />
  );
}