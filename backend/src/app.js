import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import borrowRoutes from "./routes/borrowRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";
dotenv.config();

const app = express();

// DB connect
connectDB();

// Middleware
app.use(cors([
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
]));
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Backend + DB running 🚀");
});

// use route
app.use("/api/users", userRoutes);

//asset route
app.use("/api/assets", assetRoutes);

//asset borrow
app.use("/api/borrow", borrowRoutes);

//admin route
app.use("/api/admin", adminRoutes);

//maintenance assets
app.use("/api/maintenance", maintenanceRoutes);
export default app;


