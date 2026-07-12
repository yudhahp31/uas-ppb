import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getDB } from "../database";

export default function Home() {
  const [moments, setMoments] = useState([]);
  const router = useRouter();

  const fetchMoments = async () => {
    const db = await getDB();
    const allRows = await db.getAllAsync(
      "SELECT * FROM moments ORDER BY id DESC",
    );
    setMoments(allRows);
  };

  useFocusEffect(
    useCallback(() => {
      fetchMoments();
    }, []),
  );

  const deleteMoment = async (id) => {
    Alert.alert("Hapus Momen", "Yakin ingin menghapus memori ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          const db = await getDB();
          await db.runAsync("DELETE FROM moments WHERE id = ?", [id]);
          fetchMoments();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={moments}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push(`/detail/${item.id}`)}
            onLongPress={() => deleteMoment(item.id)}
            style={styles.cardWrapper}
          >
            <ImageBackground
              source={{ uri: item.imageUri }}
              style={styles.cardImage}
              imageStyle={{ borderRadius: 16 }}
            >
              <View style={styles.overlay}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.locationRow}>
                  <Ionicons name="location-sharp" size={14} color="#fff" />
                  <Text style={styles.date}>{item.date}</Text>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={64} color="#ccc" />
            <Text style={styles.empty}>Belum ada memori perjalanan.</Text>
          </View>
        }
      />
      <TouchableOpacity style={styles.fab} onPress={() => router.push("/add")}>
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#FAFAFA" },
  cardWrapper: {
    marginBottom: 16,
    borderRadius: 16,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  cardImage: { width: "100%", height: 220, justifyContent: "flex-end" },
  overlay: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  title: { fontSize: 20, fontWeight: "700", color: "white", marginBottom: 4 },
  locationRow: { flexDirection: "row", alignItems: "center" },
  date: { fontSize: 13, color: "#E0E0E0", marginLeft: 4 },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  empty: { textAlign: "center", marginTop: 16, color: "#888", fontSize: 16 },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    backgroundColor: "#212121",
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
});
