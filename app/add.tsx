import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getDB } from "../database";

export default function AddMoment() {
  const router = useRouter();
  const cameraRef = useRef(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUri, setImageUri] = useState(null);
  const [location, setLocation] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isLoadingLoc, setIsLoadingLoc] = useState(true);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Ditolak", "Izin lokasi dibutuhkan.");
        setIsLoadingLoc(false);
        return;
      }
      try {
        let currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setLocation(currentLocation.coords);
      } catch (error) {
        Alert.alert("Error", "Gagal mendapatkan lokasi.");
      }
      setIsLoadingLoc(false);
    })();
  }, []);

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      setImageUri(photo.uri);
      setIsCameraOpen(false);
    }
  };

  const handleSave = async () => {
    if (!title || !imageUri || !location) {
      Alert.alert("Ops!", "Judul, Foto, dan Lokasi wajib diisi.");
      return;
    }
    const date = new Date().toLocaleString();
    const db = await getDB();
    try {
      await db.runAsync(
        "INSERT INTO moments (title, description, date, imageUri, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)",
        [
          title,
          description,
          date,
          imageUri,
          location.latitude,
          location.longitude,
        ],
      );
      router.back();
    } catch (e) {
      Alert.alert("Error", "Gagal menyimpan data.");
    }
  };

  if (isCameraOpen) {
    if (!cameraPermission || !cameraPermission.granted) {
      return (
        <View style={styles.center}>
          <Text style={{ marginBottom: 16 }}>
            Izinkan akses kamera untuk memotret momen
          </Text>
          <TouchableOpacity
            style={styles.btnPill}
            onPress={requestCameraPermission}
          >
            <Text style={styles.btnText}>Beri Izin</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={{ flex: 1 }}>
        <CameraView style={{ flex: 1 }} facing="back" ref={cameraRef}>
          <View style={styles.cameraBtnContainer}>
            <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
              <View style={styles.captureInner} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setIsCameraOpen(false)}
            >
              <Ionicons name="close-circle" size={48} color="white" />
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputGroup}>
        <TextInput
          style={styles.inputTitle}
          placeholder="Beri judul momen ini..."
          placeholderTextColor="#aaa"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={styles.inputDesc}
          placeholder="Ceritakan apa yang terjadi..."
          placeholderTextColor="#aaa"
          value={description}
          onChangeText={setDescription}
          multiline
        />
      </View>

      <View style={styles.locCard}>
        <Ionicons name="compass-outline" size={24} color="#555" />
        {isLoadingLoc ? (
          <ActivityIndicator size="small" style={{ marginLeft: 10 }} />
        ) : (
          <Text style={styles.locText}>
            {location
              ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
              : "Mencari lokasi..."}
          </Text>
        )}
      </View>

      {imageUri ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: imageUri }} style={styles.preview} />
          <TouchableOpacity
            onPress={() => setIsCameraOpen(true)}
            style={styles.retakeBtn}
          >
            <Ionicons name="refresh" size={18} color="white" />
            <Text style={{ color: "white", marginLeft: 6, fontWeight: "600" }}>
              Foto Ulang
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.btnCamera}
          onPress={() => setIsCameraOpen(true)}
        >
          <Ionicons name="camera-outline" size={32} color="#555" />
          <Text style={styles.cameraText}>Ambil Foto Sekarang</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
        <Text style={styles.btnSaveText}>Simpan ke Diary</Text>
        <Ionicons name="checkmark" size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  inputGroup: { marginBottom: 24 },
  inputTitle: {
    fontSize: 24,
    fontWeight: "bold",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 12,
    marginBottom: 12,
    color: "#222",
  },
  inputDesc: {
    fontSize: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 12,
    minHeight: 60,
    color: "#444",
  },
  locCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  locText: { marginLeft: 12, color: "#555", fontSize: 14, fontWeight: "500" },
  btnCamera: {
    backgroundColor: "#FAFAFA",
    borderWidth: 2,
    borderColor: "#EEE",
    borderStyle: "dashed",
    height: 150,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  cameraText: { marginTop: 8, color: "#555", fontWeight: "500" },
  btnSave: {
    backgroundColor: "#212121",
    flexDirection: "row",
    padding: 18,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginTop: "auto",
  },
  btnSaveText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
    marginRight: 8,
  },
  btnPill: {
    backgroundColor: "#212121",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  btnText: { color: "white", fontWeight: "bold" },
  previewContainer: { position: "relative", marginBottom: 24 },
  preview: { width: "100%", height: 200, borderRadius: 16 },
  retakeBtn: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: "center",
  },
  cameraBtnContainer: {
    flex: 1,
    backgroundColor: "transparent",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingBottom: 40,
  },
  captureBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "white",
  },
  cancelBtn: { position: "absolute", bottom: 55, right: 30 },
});
