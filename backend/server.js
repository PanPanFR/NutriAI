import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import aiRoutes from "./routes/aiRoutes.js";

// Load environment variables from .env file
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Use routes
app.use("/api", aiRoutes);

// Port from environment variables or default
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 AI Server running on port ${PORT}`);
});
