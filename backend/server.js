import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";

import authRoutes from "./src/routes/authRoutes.js";
import ownerRoutes from "./src/routes/ownerRoutes.js";
import garageRoutes from "./src/routes/garageRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

import infoRoutes from "./src/routes/infoRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import documentRoutes from "./src/routes/documentRoutes.js";
import noticeRoutes from "./src/routes/noticeRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.use("/api/uploads/avatars", express.static("uploads/avatars"));
app.use("/", infoRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/garage", garageRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing. Copy .env.example to .env and fill it in.");
    }
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server", error.message);
    process.exit(1);
  }
}
start();