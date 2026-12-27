import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View, Button, StyleSheet, TouchableOpacity } from "react-native";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

import PlantCard from "@/components/PlantCard";
import WeatherCard from "@/components/WeatherCard";
import { useTheme } from "@/context/ThemeContext";
import { PlantStats } from "@/data/plants";
import { usePlants } from "@/hooks/usePlants";
import { fetchPlantStats, waterPlantById } from "@/services/plantService";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/context/AuthContext";
import { fetchStatsWithCache } from "@/services/plantCache";

// Abdallah Hayyun 355
export default function HomeScreen() {
  const { styles } = useTheme();
  const {isAdmin, user} = useAuth();
  const userId = user?.id ?? "";
  const [temperature, setTemperature] = useState(27);
  const [humidity, setHumidity] = useState(82);
  const [filter, setFilter] = useState("Semua");
  const [stats, setStats] = useState<PlantStats | null>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const { plants, loading, loadingMore, error, cachedAt, loadMore, refresh, updatePlant } = usePlants(filter);
const loadStats = () => fetchStatsWithCache(userId).then(setStats).catch(() => {});

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTemperature(26 + Math.round(Math.random() * 3));
      setHumidity(80 + Math.round(Math.random() * 5));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const waterPlant = async (id: number) => {
    try {
      await waterPlantById(id);
      updatePlant(id, { condition: "Sehat" });
      loadStats();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const totalPlants = stats?.total_quantity ?? 0;
  const attentionCount = stats?.attention_count ?? 0;

  const header = (
    <View>
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>Selamat Datang 👋</Text>
        <Text style={styles.welcomeText}>Masuk sebagai: {isAdmin ? "Admin" : "User"}</Text>
        <Text style={styles.welcomeText}>
          Pantau kondisi tanaman hidroponik kamu dengan mudah.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Dashboard</Text>
      <View style={styles.dashboard}>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>🌱</Text>
          <Text style={styles.statValue}>{totalPlants}</Text>
          <Text style={styles.statLabel}>Total Tanaman</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>🌡️</Text>
          <Text style={styles.statValue}>{temperature}°C</Text>
          <Text style={styles.statLabel}>Suhu</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>💧</Text>
          <Text style={styles.statValue}>{humidity}%</Text>
          <Text style={styles.statLabel}>Kelembapan</Text>
        </View>
        <View style={[styles.statCard, attentionCount > 0 && styles.statCardAlert]}>
          <Text style={styles.statEmoji}>⚠️</Text>
          <Text style={[styles.statValue, attentionCount > 0 && styles.statValueAlert]}>
            {attentionCount}
          </Text>
          <Text style={styles.statLabel}>Perhatian</Text>
        </View>
      </View>

      <WeatherCard />

      <Text style={styles.sectionTitle}>Tanaman Hidroponik</Text>
      {cachedAt && (
      <Text style={styles.emptyText}>
        Mode offline: data tersimpan {new Date(cachedAt).toLocaleString("id-ID")}
      </Text>
      )}
      <View style={styles.filterRow}>
        {["Semua", "Sehat", "Perlu Air"].map((item) => (
          <Pressable
            key={item}
            style={[styles.filterButton, filter === item && styles.filterButtonActive]}
            onPress={() => {
              Haptics.selectionAsync();
              setFilter(item);
            }}
          >
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={plants}
      keyExtractor={(p) => String(p.id)}
      renderItem={({ item }) => <PlantCard plant={item} onWater={isAdmin ? waterPlant : undefined} />}
      onEndReached={loadMore}
      refreshing={loading && plants.length > 0}
      onRefresh={() => {
        refresh();
        loadStats();
      }}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={header}
      ListEmptyComponent={
        loading ? <ActivityIndicator color="#16a34a" /> : (
          <Text style={styles.emptyText}>{error ?? "Tidak ada tanaman."}</Text>
        )
      }
      ListFooterComponent={
        <View>
          {loadingMore && <ActivityIndicator color="#16a34a" />}
          <Text style={[styles.footer, { fontSize: 13 }]}>HydroGrow © 2026</Text>
        </View>
      }
    />
  );
}