import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { InsertSearchHistory, insertProductSchema, insertSearchHistorySchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { searchSimilarProducts } from "./services/image-service";
import { fetchAmazonProducts } from "./services/amazon";
import { fetchAdmitadProducts } from "./services/admitad";
import { fetchImpactProducts } from "./services/impact";

// Configure multer for image uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(process.cwd(), "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, uniqueSuffix + ext);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, and WebP are allowed."));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Get all categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json({ categories });
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Get products (trending or by category)
  app.get("/api/products", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const limit = parseInt(req.query.limit as string || "20");
      
      let products;
      if (category) {
        products = await storage.getProductsByCategory(category, limit);
      } else {
        products = await storage.getProducts(limit);
      }
      
      res.json({ products });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Get product by ID
  app.get("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }
      
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json({ product });
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Search products by text
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      const limit = parseInt(req.query.limit as string || "20");
      const products = await storage.searchProductsByText(query, limit);
      
      // Save search history if userId is provided
      const userId = parseInt(req.query.userId as string || "0");
      if (userId > 0) {
        const searchHistoryData: InsertSearchHistory = {
          userId,
          searchQuery: query
        };
        await storage.createSearchHistory(searchHistoryData);
      }
      
      res.json({ products });
    } catch (error) {
      console.error("Error searching products:", error);
      res.status(500).json({ message: "Failed to search products" });
    }
  });

  // Upload image and search similar products
  app.post("/api/visual-search", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image uploaded" });
      }
      
      const imagePath = req.file.path;
      
      // Process image and get feature vector
      const products = await searchSimilarProducts(imagePath);
      
      // Save search history if userId is provided
      const userId = parseInt(req.body.userId as string || "0");
      if (userId > 0) {
        const imageUrl = `/uploads/${path.basename(imagePath)}`;
        const searchHistoryData: InsertSearchHistory = {
          userId,
          imageUrl
        };
        await storage.createSearchHistory(searchHistoryData);
      }
      
      res.json({ products });
    } catch (error) {
      console.error("Error processing visual search:", error);
      res.status(500).json({ message: "Failed to process visual search" });
    }
  });

  // Get user's search history
  app.get("/api/search-history", async (req, res) => {
    try {
      const userId = parseInt(req.query.userId as string);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const limit = parseInt(req.query.limit as string || "20");
      const searchHistory = await storage.getSearchHistory(userId, limit);
      
      res.json({ searchHistory });
    } catch (error) {
      console.error("Error fetching search history:", error);
      res.status(500).json({ message: "Failed to fetch search history" });
    }
  });

  // Clear user's search history
  app.delete("/api/search-history", async (req, res) => {
    try {
      const userId = parseInt(req.query.userId as string);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      await storage.clearSearchHistory(userId);
      
      res.json({ message: "Search history cleared successfully" });
    } catch (error) {
      console.error("Error clearing search history:", error);
      res.status(500).json({ message: "Failed to clear search history" });
    }
  });

  // Get affiliate settings (for admin panel)
  app.get("/api/affiliate-settings", async (req, res) => {
    try {
      const settings = await storage.getAffiliateSettings();
      
      // Remove sensitive information
      const safeSettings = settings.map(setting => ({
        id: setting.id,
        name: setting.name,
        active: setting.active,
        // Mask sensitive data
        hasApiKey: !!setting.apiKey,
        hasSecret: !!setting.secret,
        hasAccountId: !!setting.accountId,
        hasAffiliateTag: !!setting.affiliateTag
      }));
      
      res.json({ settings: safeSettings });
    } catch (error) {
      console.error("Error fetching affiliate settings:", error);
      res.status(500).json({ message: "Failed to fetch affiliate settings" });
    }
  });

  // Update affiliate setting
  app.patch("/api/affiliate-settings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid setting ID" });
      }
      
      const settingUpdate = req.body;
      const updatedSetting = await storage.updateAffiliateSetting(id, settingUpdate);
      
      // Remove sensitive information
      const safeSetting = {
        id: updatedSetting.id,
        name: updatedSetting.name,
        active: updatedSetting.active,
        hasApiKey: !!updatedSetting.apiKey,
        hasSecret: !!updatedSetting.secret,
        hasAccountId: !!updatedSetting.accountId,
        hasAffiliateTag: !!updatedSetting.affiliateTag
      };
      
      res.json({ setting: safeSetting });
    } catch (error) {
      console.error("Error updating affiliate setting:", error);
      res.status(500).json({ message: "Failed to update affiliate setting" });
    }
  });

  // Fetch products from external sources (refresh)
  app.post("/api/refresh-products", async (req, res) => {
    try {
      const results = {
        amazon: 0,
        admitad: 0,
        impact: 0
      };
      
      // Fetch Amazon products
      try {
        const amazonProducts = await fetchAmazonProducts();
        for (const product of amazonProducts) {
          const validatedProduct = insertProductSchema.parse(product);
          await storage.createProduct(validatedProduct);
          results.amazon++;
        }
      } catch (error) {
        console.error("Error fetching Amazon products:", error);
      }
      
      // Fetch Admitad products
      try {
        const admitadProducts = await fetchAdmitadProducts();
        for (const product of admitadProducts) {
          const validatedProduct = insertProductSchema.parse(product);
          await storage.createProduct(validatedProduct);
          results.admitad++;
        }
      } catch (error) {
        console.error("Error fetching Admitad products:", error);
      }
      
      // Fetch Impact products
      try {
        const impactProducts = await fetchImpactProducts();
        for (const product of impactProducts) {
          const validatedProduct = insertProductSchema.parse(product);
          await storage.createProduct(validatedProduct);
          results.impact++;
        }
      } catch (error) {
        console.error("Error fetching Impact products:", error);
      }
      
      res.json({ 
        message: "Product refresh completed",
        results
      });
    } catch (error) {
      console.error("Error refreshing products:", error);
      res.status(500).json({ message: "Failed to refresh products" });
    }
  });

  // Serve uploaded images
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  return httpServer;
}
