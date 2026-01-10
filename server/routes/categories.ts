import { Router, Request, Response } from "express";
import { getDatabase } from "../db";
import { ObjectId } from "mongodb";
import { Category } from "@shared/api";

const router = Router();

// GET all categories
router.get("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const categories = await db.collection("categories").find({}).toArray();

    // Convert MongoDB _id to id for frontend compatibility
    const formatted = categories.map((c: any) => ({
      id: c._id.toString(),
      name: c.name,
      description: c.description,
      createdAt: c.createdAt,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("[CostCalc] Error fetching categories:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// POST new category
router.post("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const category = req.body as Category;

    const result = await db.collection("categories").insertOne({
      ...category,
      _id: new ObjectId(category.id),
    });

    res.status(201).json({ ...category, _id: result.insertedId });
  } catch (error) {
    console.error("[CostCalc] Error creating category:", error);
    res.status(500).json({ error: "Failed to create category" });
  }
});

// PUT update category
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;
    const category = req.body as Category;

    const result = await db
      .collection("categories")
      .updateOne({ _id: new ObjectId(id) }, { $set: category });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json(category);
  } catch (error) {
    console.error("[CostCalc] Error updating category:", error);
    res.status(500).json({ error: "Failed to update category" });
  }
});

// DELETE category
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;

    const result = await db
      .collection("categories")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("[CostCalc] Error deleting category:", error);
    res.status(500).json({ error: "Failed to delete category" });
  }
});

export { router as default };
