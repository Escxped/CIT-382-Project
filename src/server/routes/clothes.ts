import { Router } from "express";
import {
  listClothes,
  createClothes,
  updateClothes,
  deleteClothes,
} from "../controllers/clothes.js";

const router = Router();

router.get("/", listClothes);
router.post("/", createClothes);
router.patch("/:id", updateClothes);
router.delete("/:id", deleteClothes);

export default router;
