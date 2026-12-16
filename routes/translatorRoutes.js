
import express from "express";
import {
  translateText,
  getSupportedLanguages,
} from "../controllers/translatorController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/translate", translateText);
router.get("/languages", getSupportedLanguages);

export default router;
