import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { supabase } from "@/lib/supabase";

const CHANNEL_ID = "penyiraman";

// tampilkan notifikasi walau aplikasi sedang dibuka
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensurePermission() {
  if (Platform.OS === "web") throw new Error("Notifikasi hanya untuk Android/iOS");
  if (Platform.OS === "android") {
    // channel harus dibuat sebelum meminta izin (Android 13+)
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Pengingat Penyiraman",
      importance: Notifications.AndroidImportance.MAX,
    });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") ({ status } = await Notifications.requestPermissionsAsync());
  if (status !== "granted") throw new Error("Izin notifikasi ditolak");
}

const content = (title: string, body: string) => ({
  title,
  body,
  data: { url: "/tanaman" },
});

// seconds = 0 berarti langsung (lokal), > 0 berarti terjadwal
export async function scheduleReminder(seconds = 0) {
  await ensurePermission();
  await Notifications.scheduleNotificationAsync({
    content: content("HydroGrow 🌱", "Cek tanaman yang perlu air."),
    trigger: seconds
      ? {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds,
          channelId: CHANNEL_ID,
        }
      : Platform.OS === "android" ? { channelId: CHANNEL_ID } : null,
  });
}

export async function scheduleDaily(hour: number, minute: number) {
  await ensurePermission();
  await Notifications.cancelScheduledNotificationAsync("harian");
  await Notifications.scheduleNotificationAsync({
    identifier: "harian",
    content: content("Waktunya cek tanaman 💧", "Pengingat harian HydroGrow."),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
}

export const cancelAll = () => Notifications.cancelAllScheduledNotificationsAsync();

export async function registerPushToken() {
  await ensurePermission();
  if (!Device.isDevice) throw new Error("Gunakan HP fisik untuk push");

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) throw new Error("projectId belum ada, jalankan: npx eas-cli@latest init");

  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  const { error } = await supabase
    .from("push_tokens")
    .upsert({ token, platform: Platform.OS, updated_at: new Date().toISOString() }, { onConflict: "user_id,token" });
  if (error) throw new Error(`Token: ${token}\nGagal disimpan: ${error.message}`);
  return token;
}