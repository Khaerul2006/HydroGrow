import * as Location from "expo-location";

import { Coordinates, DEFAULT_COORDS } from "@/services/weatherService";

export type LocationResult = { coords: Coordinates; fromDevice: boolean };

export const getDeviceCoords = async (): Promise<LocationResult> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      return { coords: DEFAULT_COORDS, fromDevice: false };
    }

    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
      fromDevice: true,
    };
  } catch {
    return { coords: DEFAULT_COORDS, fromDevice: false };
  }
};