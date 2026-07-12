import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { initDatabase } from "../database";

export default function Layout() {
  const [dbInitialized, setDbInitialized] = useState(false);

  useEffect(() => {
    const setupDB = async () => {
      try {
        await initDatabase();
        setDbInitialized(true);
      } catch (e) {
        console.error("Gagal inisiasi database", e);
      }
    };
    setupDB();
  }, []);

  if (!dbInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading Database...</Text>
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "UAS" }} />
      <Stack.Screen name="add" options={{ title: "Tambah" }} />
      <Stack.Screen name="detail/[id]" options={{ title: "Detail" }} />
    </Stack>
  );
}
