import { MongoClient, Db } from "mongodb";

let dbInstance: Db | null = null;
let clientInstance: MongoClient | null = null;

const MONGODB_URI = process.env.MONGODB_URI || import.meta.env.VITE_MONGODB_URI;

if (!MONGODB_URI) {
  console.warn(
    "[CostCalc] MongoDB URI not found. Using localStorage instead."
  );
}

export async function connectToDatabase(): Promise<Db> {
  if (dbInstance) {
    return dbInstance;
  }

  if (!MONGODB_URI) {
    console.warn(
      "[CostCalc] ⚠️  MONGODB_URI not configured. Running in offline mode."
    );
    throw new Error(
      "MONGODB_URI is not defined. Please set it in your environment."
    );
  }

  try {
    const client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 5000,
    });
    await client.connect();
    console.log("[CostCalc] ✅ Connected to MongoDB");

    clientInstance = client;
    dbInstance = client.db("costcalc");

    // Create collections if they don't exist
    await ensureCollections(dbInstance);

    return dbInstance;
  } catch (error) {
    console.error("[CostCalc] MongoDB Connection Error:", error);
    console.log("[CostCalc] App will run without MongoDB. Check your credentials.");
    throw error;
  }
}

async function ensureCollections(db: Db): Promise<void> {
  try {
    // Categories collection
    const categoriesExists = await db
      .listCollections({ name: "categories" })
      .toArray();
    if (categoriesExists.length === 0) {
      await db.createCollection("categories");
      console.log("[CostCalc] Created categories collection");
    }

    // Raw Materials collection
    const materialsExists = await db
      .listCollections({ name: "raw_materials" })
      .toArray();
    if (materialsExists.length === 0) {
      await db.createCollection("raw_materials");
      console.log("[CostCalc] Created raw_materials collection");
    }

    // Recipes collection
    const recipesExists = await db
      .listCollections({ name: "recipes" })
      .toArray();
    if (recipesExists.length === 0) {
      await db.createCollection("recipes");
      console.log("[CostCalc] Created recipes collection");
    }

    // Productions collection
    const productionsExists = await db
      .listCollections({ name: "productions" })
      .toArray();
    if (productionsExists.length === 0) {
      await db.createCollection("productions");
      console.log("[CostCalc] Created productions collection");
    }
  } catch (error) {
    console.error("[CostCalc] Error creating collections:", error);
  }
}

export async function getDatabase(): Promise<Db> {
  if (dbInstance) {
    return dbInstance;
  }
  return connectToDatabase();
}

export async function disconnectDatabase(): Promise<void> {
  if (clientInstance) {
    await clientInstance.close();
    dbInstance = null;
    clientInstance = null;
    console.log("[CostCalc] Disconnected from MongoDB");
  }
}
