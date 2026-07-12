import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { getDB } from "../../database";

export default function Detail() {
  const { id } = useLocalSearchParams();
  const [moment, setMoment] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      const db = await getDB();
      const result = await db.getFirstAsync(
        "SELECT * FROM moments WHERE id = ?",
        [id],
      );
      setMoment(result);
    };
    fetchDetail();
  }, [id]);

  if (!moment) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#212121" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} bounces={false}>
      {/* Kontainer Foto dengan Latar Belakang Gelap */}
      <View style={styles.imageWrapper}>
        <Image source={{ uri: moment.imageUri }} style={styles.heroImage} />
      </View>

      <View style={styles.contentSheet}>
        <View style={styles.sheetHandle} />

        <Text style={styles.title}>{moment.title}</Text>

        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={16} color="#777" />
          <Text style={styles.date}>{moment.date}</Text>
        </View>

        {moment.description ? (
          <Text style={styles.desc}>{moment.description}</Text>
        ) : null}

        <View style={styles.mapContainer}>
          <View style={styles.mapHeader}>
            <Ionicons name="location" size={18} color="#212121" />
            <Text style={styles.coordText}>Lokasi Terekam</Text>
          </View>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: moment.latitude,
              longitude: moment.longitude,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
          >
            <Marker
              coordinate={{
                latitude: moment.latitude,
                longitude: moment.longitude,
              }}
            />
          </MapView>
          <Text style={styles.coordValue}>
            {moment.latitude.toFixed(6)}, {moment.longitude.toFixed(6)}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  // Pembungkus gambar agar proporsi portrait aman
  imageWrapper: {
    width: "100%",
    height: 450, // Ditinggikan untuk memberikan ruang vertikal foto portrait
    backgroundColor: "#1A1A1A", // Warna gelap agar kontras dengan pinggiran foto
    justifyContent: "center",
    alignItems: "center",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain", // Menampilkan seluruh gambar secara utuh tanpa terpotong
  },
  contentSheet: {
    backgroundColor: "#FAFAFA",
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    minHeight: 500,
  },
  sheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: "#DDD",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: { fontSize: 28, fontWeight: "800", color: "#111", marginBottom: 8 },
  metaRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  date: { fontSize: 14, color: "#777", marginLeft: 6 },
  desc: { fontSize: 16, color: "#444", lineHeight: 24, marginBottom: 30 },
  mapContainer: {
    overflow: "hidden",
    borderRadius: 16,
    backgroundColor: "#FFF",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  mapHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  coordText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#212121",
    marginLeft: 8,
  },
  map: { width: "100%", height: 200 },
  coordValue: {
    padding: 12,
    fontSize: 12,
    color: "#888",
    textAlign: "center",
    backgroundColor: "#FFF",
  },
});
