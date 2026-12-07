import AsyncStorage from "@react-native-async-storage/async-storage";

// interface

export interface OpenMeteoResponse {
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
  };
}

export interface WeatherData {
  temperature: number; // °C
  humidity: number; // %
  windSpeed: number; // km/jam
  updatedAt: string; // waktu data dari API
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// konfigurasi

// Cadangan jika izin lokasi ditolak (Jakarta)
export const DEFAULT_COORDS: Coordinates = { latitude: -6.2, longitude: 106.82 };

const buildUrl = ({ latitude, longitude }: Coordinates) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
  `&longitude=${longitude}` +
  `&current=temperature_2m,relative_humidity_2m,wind_speed_10m` +
  `&timezone=auto`;

const CACHE_KEY = "hydrogrow-weather";
const TIMEOUT_MS = 8000;

// CUSTOM ASYNC FUNCTION

export const fetchWeather = async (coords: Coordinates = DEFAULT_COORDS): Promise<WeatherData> => {
  const API_URL = buildUrl(coords);
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Server cuaca error (HTTP ${response.status})`);
  }

  const json: OpenMeteoResponse = await response.json();

  // Masukkan data API ke dalam object sesuai Interface
  const weather: WeatherData = {
    temperature: json.current.temperature_2m,
    humidity: json.current.relative_humidity_2m,
    windSpeed: json.current.wind_speed_10m,
    updatedAt: json.current.time,
  };

  return weather;
};

// PROMISE: resolve() & reject()

// Promise manual: reject jika waktu habis
const timeoutAfter = (ms: number): Promise<never> =>
  new Promise((_resolve, reject) => {
    setTimeout(() => reject(new Error("Waktu permintaan habis")), ms);
  });

// Promise manual: resolve jika data valid, reject jika tidak
export const validateWeather = (data: WeatherData): Promise<WeatherData> =>
  new Promise((resolve, reject) => {
    const valid =
      Number.isFinite(data.temperature) &&
      Number.isFinite(data.humidity) &&
      data.humidity >= 0 &&
      data.humidity <= 100;

    if (valid) {
      resolve(data);
    } else {
      reject(new Error("Data cuaca dari server tidak valid"));
    }
  });

// Simpan cache ke AsyncStorage (pre-built async function)
export const saveWeatherCache = (data: WeatherData): Promise<void> =>
  AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));

// Baca cache: Promise.resolve jika ada, Promise.reject jika kosong
export const getCachedWeather = (): Promise<WeatherData> =>
  AsyncStorage.getItem(CACHE_KEY).then((raw) => {
    if (raw === null) {
      return Promise.reject(new Error("Belum ada data cuaca tersimpan"));
    }
    return Promise.resolve(JSON.parse(raw) as WeatherData);
  });

// Gabungan: ambil dari API (maks 8 detik) -> validasi -> simpan cache
// Pakai rantai .then() sehingga mudah dibaca alurnya.
export const getWeather = (coords: Coordinates = DEFAULT_COORDS): Promise<WeatherData> =>
  Promise.race([fetchWeather(coords), timeoutAfter(TIMEOUT_MS)])
    .then(validateWeather)
    .then((data) => {
      saveWeatherCache(data);
      return data;
    });

export const getCareAdvice = (weather: WeatherData): string => {
  if (weather.temperature >= 32) {
    return "Cuaca panas. Periksa air nutrisi lebih sering dan beri peneduh.";
  }
  if (weather.temperature <= 20) {
    return "Cuaca dingin. Pertumbuhan bisa melambat, jaga suhu larutan nutrisi.";
  }
  if (weather.humidity >= 85) {
    return "Kelembapan tinggi. Pastikan sirkulasi udara agar tidak berjamur.";
  }
  if (weather.humidity <= 50) {
    return "Udara kering. Tanaman lebih cepat kehilangan air, cek tandon.";
  }
  return "Kondisi cuaca ideal untuk tanaman hidroponik.";
};