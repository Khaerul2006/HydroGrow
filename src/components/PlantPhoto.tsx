import AsyncStorage from "@react-native-async-storage/async-storage";
import { CameraView, useCameraPermissions } from "expo-camera";
import { File, Paths } from "expo-file-system";
import { useEffect, useRef, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";

export default function PlantPhoto({ plantId }: { plantId: string }) {
  const { styles } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [uri, setUri] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const camera = useRef<CameraView>(null);
  const key = `hydrogrow-photo-${plantId}`;

  // foto tetap ada setelah aplikasi ditutup
  useEffect(() => {
    AsyncStorage.getItem(key).then(setUri);
  }, [key]);

  const openCamera = async () => {
    setError("");
    const result = permission?.granted ? permission : await requestPermission();
    if (result.granted) setOpen(true);
    else setError("Izin kamera ditolak");
  };

  const takePhoto = async () => {
    try {
      const photo = await camera.current?.takePictureAsync({ quality: 0.6 });
      if (!photo) return;
      // pindahkan dari cache ke folder permanen
      const file = new File(Paths.document, `plant-${plantId}-${Date.now()}.jpg`);
      await new File(photo.uri).copy(file);
      await AsyncStorage.setItem(key, file.uri);
      setUri(file.uri);
      setOpen(false);
    } catch {
      setError("Gagal menyimpan foto");
    }
  };

  return (
    <View style={{ width: "100%", alignItems: "center", marginTop: 12 }}>
      {open ? (
        <CameraView ref={camera} style={{ width: 240, height: 320 }} facing="back" />
      ) : (
        uri && <Image source={{ uri }} style={{ width: 240, height: 320, borderRadius: 12 }} />
      )}
      {!!error && <Text style={styles.detailText}>{error}</Text>}
      <Pressable style={styles.backButton} onPress={open ? takePhoto : openCamera}>
        <Text style={styles.backButtonText}>{open ? "Jepret" : "Foto Tanaman"}</Text>
      </Pressable>
    </View>
  );
}