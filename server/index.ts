import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { seedDatabase } from "./routes/seed";
import categoriesRouter from "./routes/categories";
import materialsRouter from "./routes/raw-materials";
import recipesRouter from "./routes/recipes";
import productionsRouter from "./routes/productions";
import { connectToDatabase } from "./db";

let dbConnected = false;
const startTime = Date.now();

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Initialize MongoDB connection on startup (non-blocking)
  connectToDatabase()
    .then(() => {
      dbConnected = true;
      console.log("[CostCalc] 🚀 Server initialized with MongoDB connection");
    })
    .catch((error) => {
      console.warn(
        "[CostCalc] ⚠️  MongoDB connection failed. App will run in offline mode.",
      );
      console.warn(
        "[CostCalc] Please verify your MONGODB_URI environment variable and MongoDB Atlas credentials.",
      );
      dbConnected = false;
    });

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    const uptime = (Date.now() - startTime) / 1000; // in seconds
    res.json({
      status: "API running successfully",
      mongodb: dbConnected ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
      uptime: Math.round(uptime),
      environment: process.env.NODE_ENV || "development",
    });
  });

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Seed database with demo data
  app.post("/api/seed", seedDatabase);

  // Register CRUD routes
  app.use("/api/categories", categoriesRouter);
  app.use("/api/raw-materials", materialsRouter);
  app.use("/api/recipes", recipesRouter);
  app.use("/api/productions", productionsRouter);

  return app;
}
