import express from "express";
import { askAI } from "../controllers/aiController.js";

const router = express.Router();

// Define routes
router.post("/askai", askAI);

export default router;