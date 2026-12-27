import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, Text } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import * as notif from "@/services/notificationService";

export default function NotifikasiScreen() {
  const { styles } = useTheme();
  const [status, setStatus] = useState("");
  const [token, setToken] = useState("");
  const [received, setReceived] = useState("Belum ada");

  // penerima notifikasi saat aplikasi terbuka
  useEffect(() => {
    if (Platform.OS === "web") return;
    const sub = Notifications.addNotificationReceivedListener((n) => {
      const { title, body } = n.request.content;
      setReceived(`${title ?? ""} - ${body ?? ""}`);
    });
    return () => sub.remove();
  }, []);

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      setStatus(success);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Gagal");
    }
  };

  const buttons: [string, () => void][] = [
    ["Notifikasi Sekarang", () => run(() => notif.scheduleReminder(), "Terkirim")],
    ["Jadwalkan 10 Detik", () => run(() => notif.scheduleReminder(10), "Muncul 10 detik lagi")],
    ["Pengingat Harian 07.00", () => run(() => notif.scheduleDaily(7, 0), "Dijadwalkan tiap 07.00")],
    ["Batalkan Semua Jadwal", () => run(notif.cancelAll, "Jadwal dibatalkan")],
    ["Daftarkan Token Push", () => run(async () => setToken(await notif.registerPushToken()), "Token tersimpan")],
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Notifikasi</Text>
      {buttons.map(([label, onPress]) => (
        <Pressable key={label} style={[styles.backButton, { marginTop: 12 }]} onPress={onPress}>
          <Text style={styles.backButtonText}>{label}</Text>
        </Pressable>
      ))}
      <Text style={styles.detailText}>{status}</Text>
      {!!token && <Text selectable style={styles.detailText}>{token}</Text>}
      <Text style={styles.detailText}>Terakhir diterima: {received}</Text>
    </ScrollView>
  );
}

//abdallah hayyun 355