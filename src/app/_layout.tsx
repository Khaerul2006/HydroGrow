import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useNotificationRouting } from "@/hooks/useNotificationRouting";
import Navbar from "@/components/Navbar";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";

function RootNavigator() {
  const { session, loading } = useAuth();
  const { isDark } = useTheme();
  useNotificationRouting(!loading && !!session);

  if (loading) {
    return (
      <View style={{
        flex: 1, alignItems: "center", justifyContent: "center",
        backgroundColor: isDark ? "#0f172a" : "#f0fdf4",
      }}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  const isLoggedIn = !!session;

  return (
    <Stack>
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="index" options={{ header: () => <Navbar /> }} />
        <Stack.Screen name="tanaman" options={{ header: () => <Navbar /> }} />
        <Stack.Screen name="pengaturan" options={{ header: () => <Navbar /> }} />
        <Stack.Screen name="tentang" options={{ header: () => <Navbar /> }} />
        <Stack.Screen name="notifikasi" options={{ header: () => <Navbar /> }} />
        
        <Stack.Screen
          name="detail"
          options={{
            title: "Detail Tanaman",
            headerStyle: { backgroundColor: "#166534" },
            headerTintColor: "#ffffff",
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}