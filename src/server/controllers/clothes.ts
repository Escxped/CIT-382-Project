import type { Request, Response } from "express";
import { pool } from "../db.js";

/**
 * GET /api/clothes
 * Return all clothing items
 */
export async function listClothes(req: Request, res: Response): Promise<void> {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        id,
        name,
        image_url,
        category,
        primary_color,
        formality,
        created_at
      FROM clothing_items
      ORDER BY id DESC
      `
    );

    res.json(rows);
  } catch (error) {
    console.error("Error fetching clothes:", error);
    res.status(500).json({ error: "Failed to fetch clothes" });
  }
}

/**
 * POST /api/clothes
 * Create a clothing item
 */
export async function createClothes(req: Request, res: Response): Promise<void> {
  try {
    const {
      name,
      image_url,
      category,
      primary_color,
      formality
    } = req.body;

    if (!category) {
      res.status(400).json({ error: "Category is required" });
      return;
    }

    const [result] = await pool.query(
      `
      INSERT INTO clothing_items
        (name, image_url, category, primary_color, formality)
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        name || null,
        image_url || null,
        category,
        primary_color || null,
        formality || "casual"
      ]
    );

    const insertId = (result as any).insertId;

    const [rows] = await pool.query(
      `
      SELECT 
        id,
        name,
        image_url,
        category,
        primary_color,
        formality,
        created_at
      FROM clothing_items
      WHERE id = ?
      `,
      [insertId]
    );

    res.status(201).json((rows as any[])[0]);
  } catch (error) {
    console.error("Error creating clothing item:", error);
    res.status(500).json({ error: "Failed to create clothing item" });
  }
}

/**
 * PATCH /api/clothes/:id
 * Update a clothing item
 */
export async function updateClothes(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);

    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }

    const {
      name,
      image_url,
      category,
      primary_color,
      formality
    } = req.body;

    const fields: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      fields.push("name = ?");
      values.push(name);
    }
    if (image_url !== undefined) {
      fields.push("image_url = ?");
      values.push(image_url);
    }
    if (category !== undefined) {
      fields.push("category = ?");
      values.push(category);
    }
    if (primary_color !== undefined) {
      fields.push("primary_color = ?");
      values.push(primary_color);
    }
    if (formality !== undefined) {
      fields.push("formality = ?");
      values.push(formality);
    }

    if (fields.length === 0) {
      res.status(400).json({ error: "No fields to update" });
      return;
    }

    values.push(id);

    await pool.query(
      `UPDATE clothing_items SET ${fields.join(", ")} WHERE id = ?`,
      values
    );

    const [rows] = await pool.query(
      `
      SELECT 
        id,
        name,
        image_url,
        category,
        primary_color,
        formality,
        created_at
      FROM clothing_items
      WHERE id = ?
      `,
      [id]
    );

    if ((rows as any[]).length === 0) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json((rows as any[])[0]);
  } catch (error) {
    console.error("Error updating clothing item:", error);
    res.status(500).json({ error: "Failed to update clothing item" });
  }
}

/**
 * DELETE /api/clothes/:id
 * Delete a clothing item
 */
export async function deleteClothes(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);

    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }

    const [result] = await pool.query(
      "DELETE FROM clothing_items WHERE id = ?",
      [id]
    );

    if ((result as any).affectedRows === 0) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.status(204).send();
  } catch (error) {
    console.error("Error deleting clothing item:", error);
    res.status(500).json({ error: "Failed to delete clothing item" });
  }
}
