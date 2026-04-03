import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import userRoutes from "./routes/user";
import transactionRoutes from "./routes/transactions";
import taxCalculationRoutes from "./routes/taxCalculations";
import uploadRoutes from "./routes/uploads";
import adminAddressRoutes from "./routes/adminAddress";
import emailRoutes from "./routes/email";
import testEmailRoutes from "./routes/testEmail";
import prisma from "./lib/prisma";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/tax-calculations", taxCalculationRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/admin-address", adminAddressRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/test-email", testEmailRoutes);

// In production, serve built frontend from Express (for single-app deploy e.g. Hostinger).
// Express 5 / path-to-regexp v8 does not support app.get("*", ...) — use middleware instead.
if (isProduction) {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return next();
    }
    if (req.path.startsWith("/api")) {
      return next();
    }
    res.sendFile(path.join(distPath, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Test database connection in background
(async () => {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection error:", error);
  }
})();

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  await prisma.$disconnect();
  server.close();
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully");
  await prisma.$disconnect();
  server.close();
  process.exit(0);
});

