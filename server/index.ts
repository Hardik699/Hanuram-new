import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./db";
import { handleLogin, handleLogout } from "./routes/auth";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} from "./routes/category";
import {
  createSubCategory,
  getSubCategories,
  updateSubCategory,
  deleteSubCategory,
} from "./routes/subcategory";
import { createUnit, getUnits, updateUnit, deleteUnit } from "./routes/unit";
import {
  createVendor,
  getVendors,
  updateVendor,
  deleteVendor,
} from "./routes/vendor";
import {
  createRawMaterial,
  getRawMaterials,
  updateRMPrice,
  getRMVendorInfo,
  getPriceLogs,
  deleteRawMaterial,
} from "./routes/rawmaterial";
import {
  createRecipe,
  getRecipes,
  addRawMaterialToRecipe,
  removeRawMaterialFromRecipe,
  updateRMInRecipe,
  getRecipeHistory,
  deleteRecipe,
} from "./routes/recipe";
import { getDBStatus } from "./routes/status";

let dbConnected = false;

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Database connection middleware - connect once on first request
  let connectionInitialized = false;
  app.use(async (req, res, next) => {
    if (!connectionInitialized) {
      connectionInitialized = true;
      try {
        await connectDB();
        dbConnected = true;
      } catch (error) {
        console.error("❌ Database connection failed:", error);
        connectionInitialized = false;
        return res.status(503).json({
          success: false,
          message: "Database connection failed",
        });
      }
    }
    next();
  });

  // Health check
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  // Database status
  app.get("/api/db-status", getDBStatus);

  // Auth routes
  app.post("/api/login", handleLogin);
  app.post("/api/logout", handleLogout);

  // Category routes
  app.post("/api/categories", createCategory);
  app.get("/api/categories", getCategories);
  app.put("/api/categories", updateCategory);
  app.delete("/api/categories", deleteCategory);

  // Sub-category routes
  app.post("/api/subcategories", createSubCategory);
  app.get("/api/subcategories", getSubCategories);
  app.put("/api/subcategories", updateSubCategory);
  app.delete("/api/subcategories", deleteSubCategory);

  // Unit routes
  app.post("/api/units", createUnit);
  app.get("/api/units", getUnits);
  app.put("/api/units", updateUnit);
  app.delete("/api/units", deleteUnit);

  // Vendor routes
  app.post("/api/vendors", createVendor);
  app.get("/api/vendors", getVendors);
  app.put("/api/vendors", updateVendor);
  app.delete("/api/vendors", deleteVendor);

  // Raw Material routes
  app.post("/api/rawmaterials", createRawMaterial);
  app.get("/api/rawmaterials", getRawMaterials);
  app.put("/api/rawmaterials/price", updateRMPrice);
  app.get("/api/rawmaterials/vendor-info", getRMVendorInfo);
  app.get("/api/rawmaterials/price-logs", getPriceLogs);
  app.delete("/api/rawmaterials", deleteRawMaterial);

  // Recipe routes
  app.post("/api/recipes", createRecipe);
  app.get("/api/recipes", getRecipes);
  app.post("/api/recipes/rawmaterial", addRawMaterialToRecipe);
  app.delete("/api/recipes/rawmaterial", removeRawMaterialFromRecipe);
  app.put("/api/recipes/rawmaterial", updateRMInRecipe);
  app.get("/api/recipes/history", getRecipeHistory);
  app.delete("/api/recipes", deleteRecipe);

  return app;
}

// Initialize DB and start server
async function main() {
  try {
    console.log("🚀 Starting server...");
    console.log("🔌 Connecting to MongoDB...");

    // Try to connect to MongoDB, but don't block startup if it fails
    try {
      await connectDB();
      dbConnected = true;
      console.log("✅ MongoDB connected");
    } catch (error) {
      console.error(
        "⚠️ MongoDB connection failed, app will connect on first request:",
        error,
      );
      dbConnected = false;
    }

    const server = createServer();
    const PORT = parseInt(process.env.PORT || "8080");

    server.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`📊 Dashboard available at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

// Export for dev server
export const app = createServer();

// Run main if this is the entry point
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
