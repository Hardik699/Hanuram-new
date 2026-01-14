import { MongoClient, Db } from "mongodb";

let db: Db | null = null;
let client: MongoClient | null = null;
let connectionPromise: Promise<Db> | null = null;

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://Hardik:Hardik1@cluster0.ezeb8ew.mongodb.net/?appName=Cluster0";
const DB_NAME = "admin_dashboard";

export async function connectDB(): Promise<Db> {
  if (db) {
    return db;
  }

  // Prevent multiple simultaneous connection attempts
  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      console.log("🔌 Connecting to MongoDB Atlas...");
      client = new MongoClient(MONGODB_URI);
      await client.connect();
      db = client.db(DB_NAME);

      // Verify connection
      await db.admin().ping();
      console.log("✅ Successfully connected to MongoDB Atlas");

      return db;
    } catch (error) {
      console.error("❌ MongoDB connection failed:", error);
      connectionPromise = null; // Reset so we can retry
      throw new Error("Failed to connect to MongoDB");
    }
  })();

  return connectionPromise;
}

export function getDB(): Db {
  if (!db) {
    throw new Error("Database not connected. Call connectDB first.");
  }
  return db;
}

export async function closeDB() {
  if (client) {
    await client.close();
    db = null;
    client = null;
    console.log("Database connection closed");
  }
}
