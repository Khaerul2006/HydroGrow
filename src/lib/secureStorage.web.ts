import AsyncStorage from "@react-native-async-storage/async-storage";

// Saat SSR (di Node) tidak ada window, jadi storage dilewati.
const isServer = typeof window === "undefined";

export const secureStorage = {
  getItem: async (k: string) => (isServer ? null : AsyncStorage.getItem(k)),
  setItem: async (k: string, v: string) => {
    if (!isServer) await AsyncStorage.setItem(k, v);
  },
  removeItem: async (k: string) => {
    if (!isServer) await AsyncStorage.removeItem(k);
  },
};