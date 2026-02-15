import express from "express";
import cors from "cors";
import path from "path";

import authRoutes from "./routes/auth.js";
import clothesRoutes from "./routes/clothes.js";
import assistantRoutes from "./routes/assistant.js";
import uploadRoutes from "./routes/upload.js";

export const startServer = () => {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Serve uploaded images
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/clothes", clothesRoutes);
  app.use("/api/assistant", assistantRoutes);
  app.use("/api/upload", uploadRoutes);

  const PORT = 3001;

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};
