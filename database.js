import * as SQLite from "expo-sqlite";

// Menggunakan API terbaru Expo SDK 51+
let db = null;

export const getDB = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync("uas.db");
  }
  return db;
};

export const initDatabase = async () => {
  const database = await getDB();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS moments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      imageUri TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL
    );
  `);
};
