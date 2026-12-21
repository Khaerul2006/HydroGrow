import * as Notifications from "expo-notifications";
import { Href, router } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";

const ALLOWED = ["/", "/tanaman", "/detail", "/pengaturan", "/notifikasi"];

function openFrom(response: Notifications.NotificationResponse) {
  const { url, params } = response.notification.request.content.data ?? {};
  if (typeof url === "string" && ALLOWED.includes(url)) {
    router.push({ pathname: url, params: params as object } as Href);
  }
  Notifications.clearLastNotificationResponse();
}

export function useNotificationRouting(isLoggedIn: boolean) {
  useEffect(() => {
    if (Platform.OS === "web" || !isLoggedIn) return;

    // aplikasi dibuka dari notifikasi saat tertutup
    const last = Notifications.getLastNotificationResponse();
    if (last) openFrom(last);

    // notifikasi diketuk saat aplikasi berjalan / di background
    const tapped = Notifications.addNotificationResponseReceivedListener(openFrom);
    return () => tapped.remove();
  }, [isLoggedIn]);
}