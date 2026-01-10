import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { connectToDatabase } from "./db";

let dbConnected = false;

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Initialize MongoDB connection on startup
  connectToDatabase()
    .then(() => {
      dbConnected = true;
      console.log("[CostCalc] 🚀 Server initialized with MongoDB connection");
    })
    .catch((error) => {
      console.error("[CostCalc] ⚠️  Failed to connect to MongoDB:", error);
      dbConnected = false;
    });

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "API running successfully",
      mongodb: dbConnected ? "connected" : "disconnected",
    });
  });

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  return app;
}
