import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";

import { secureStorage } from "@/lib/secureStorage";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("EXPO_PUBLIC_SUPABASE_URL / ANON_KEY belum diisi di .env");
}

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: secureStorage,
    autoRefreshToken: true,
    persistSession: typeof window !== "undefined", // hanya di browser
    detectSessionInUrl: false,
  },
});