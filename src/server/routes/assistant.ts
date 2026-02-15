import { Router } from "express";
import { suggestOutfits } from "../controllers/assistant.js";

const router = Router();

// Post /api/assistant/suggest

router.post("/suggest", suggestOutfits);

export default router;

