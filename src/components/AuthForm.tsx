import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, Text, TextInput, View,
} from "react-native";

import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import * as Haptics from "expo-haptics";

type Mode = "login" | "register";

export default function AuthForm({ mode }: { mode: Mode }) {
  const { styles } = useTheme();
  const { signIn, signUp } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const isLogin = mode === "login";

  const submit = async () => {
    setError(null);
    setInfo(null);

    if (!email.trim() || !password) {
      setError("Email dan password wajib diisi.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    if (!isLogin && password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    setSubmitting(true);
    const result = isLogin
      ? await signIn(email, password)
      : await signUp(email, password);
    setSubmitting(false);

    if (result.error){
      setError(result.error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else if (result.needsConfirmation) {
      setInfo("Pendaftaran berhasil. Cek email kamu untuk konfirmasi, lalu login.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    // sukses + sesi terbentuk -> route guard otomatis pindah ke Beranda
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.authContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.authLogo}>🌱</Text>
        <Text style={styles.authTitle}>HydroGrow</Text>
        <Text style={styles.authSubtitle}>
          {isLogin ? "Masuk ke akun kamu" : "Buat akun baru"}
        </Text>

        <TextInput
          style={styles.authInput} placeholder="Email" placeholderTextColor="#94a3b8"
          autoCapitalize="none" autoComplete="email" keyboardType="email-address"
          value={email} onChangeText={setEmail} editable={!submitting}
        />
        <TextInput
          style={styles.authInput} placeholder="Password" placeholderTextColor="#94a3b8"
          secureTextEntry autoCapitalize="none"
          value={password} onChangeText={setPassword} editable={!submitting}
          onSubmitEditing={submit}
        />

        {error && <Text style={styles.authError}>{error}</Text>}
        {info && <Text style={styles.authInfo}>{info}</Text>}

        <Pressable
          style={[styles.authButton, submitting && styles.authButtonDisabled]}
          onPress={submit} disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.authButtonText}>{isLogin ? "Masuk" : "Daftar"}</Text>
          )}
        </Pressable>

        <View style={styles.authSwitchRow}>
          <Text style={styles.authSwitchText}>
            {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
          </Text>
          <Link href={isLogin ? "/register" : "/login"} replace>
            <Text style={styles.authLink}>{isLogin ? "Daftar" : "Masuk"}</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}