import type { Request, Response } from "express";
import { pool } from "../db.js";

type ClothingItem = {
  id: number;
  name: string | null;
  image_url: string | null;
  category: string;
  primary_color: string | null;
  formality: string | null;
};

function pickRandom<T>(arr: T[], n: number) {
  const copy = [...arr];
  const out: T[] = [];

  while (copy.length > 0 && out.length < n) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]!);
  }

  return out;
}

// ✅ This name MUST match what your route imports: suggestOutfits
export async function suggestOutfits(req: Request, res: Response) {
  try {
    const prompt = String(req.body?.prompt || "").toLowerCase().trim();

    // (Prompt isn't required yet, but nice to accept it)
    // If you want it required, uncomment:
    // if (!prompt) return res.status(400).json({ error: "prompt is required" });

    // Get clothes from DB
    const [rows] = await pool.query(
      `SELECT id, name, image_url, category, primary_color, formality
       FROM  clothing_items

       ORDER BY id DESC`
    );
    //Fixing error MySQL is not picking up ''From clothes'' 
    const items = rows as ClothingItem[];

    const tops = items.filter((i) => i.category.toLowerCase() === "top");
    const bottoms = items.filter((i) => i.category.toLowerCase() === "bottom");
    const shoes = items.filter((i) => i.category.toLowerCase() === "shoes");

    if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
      return res.json({
        outfits: [],
        message: "Add at least 1 top, 1 bottom, and 1 pair of shoes first.",
      });
    }

    // Build 3 simple outfits
    const outfits = Array.from({ length: 3 }).map((_v, idx) => {
      const top = pickRandom(tops, 1)[0]!;
      const bottom = pickRandom(bottoms, 1)[0]!;
      const shoe = pickRandom(shoes, 1)[0]!;

      return {
        id: idx + 1,
        items: [top, bottom, shoe],
        reason: prompt.includes("meeting")
          ? "Picked a simple outfit that works for a meeting."
          : "Picked a simple outfit from your closet.",
      };
    });

    return res.json({ outfits });
  } catch (err) {
    console.error("assistant error:", err);
    return res.status(500).json({ error: "Failed to get suggestions" });
  }
}
