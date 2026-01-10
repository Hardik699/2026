import { Router, Request, Response } from "express";
import { getDatabase } from "../db";
import { ObjectId } from "mongodb";
import { Recipe } from "@shared/api";

const router = Router();

// GET all recipes
router.get("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const recipes = await db.collection("recipes").find({}).toArray();

    const formatted = recipes.map((r: any) => ({
      id: r._id.toString(),
      name: r.name,
      code: r.code,
      baseQuantity: r.baseQuantity,
      baseQuantityUnit: r.baseQuantityUnit,
      profit: r.profit,
      items: r.items,
      createdAt: r.createdAt,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("[CostCalc] Error fetching recipes:", error);
    res.status(500).json({ error: "Failed to fetch recipes" });
  }
});

// POST new recipe
router.post("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const recipe = req.body as Recipe;

    const result = await db.collection("recipes").insertOne({
      _id: new ObjectId(),
      name: recipe.name,
      code: recipe.code,
      baseQuantity: recipe.baseQuantity,
      baseQuantityUnit: recipe.baseQuantityUnit,
      profit: recipe.profit,
      items: recipe.items,
      createdAt: recipe.createdAt || new Date().toISOString(),
    });

    res.status(201).json({
      id: result.insertedId.toString(),
      ...recipe,
    });
  } catch (error) {
    console.error("[CostCalc] Error creating recipe:", error);
    res.status(500).json({ error: "Failed to create recipe" });
  }
});

// PUT update recipe
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;
    const recipe = req.body as Recipe;

    const result = await db.collection("recipes").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          name: recipe.name,
          code: recipe.code,
          baseQuantity: recipe.baseQuantity,
          baseQuantityUnit: recipe.baseQuantityUnit,
          profit: recipe.profit,
          items: recipe.items,
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    res.json({
      id,
      ...recipe,
    });
  } catch (error) {
    console.error("[CostCalc] Error updating recipe:", error);
    res.status(500).json({ error: "Failed to update recipe" });
  }
});

// DELETE recipe
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;

    const result = await db
      .collection("recipes")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("[CostCalc] Error deleting recipe:", error);
    res.status(500).json({ error: "Failed to delete recipe" });
  }
});

export default router;
