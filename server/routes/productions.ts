import { Router, Request, Response } from "express";
import { getDatabase } from "../db";
import { ObjectId } from "mongodb";
import { Production } from "@shared/api";

const router = Router();

// GET all productions
router.get("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const productions = await db
      .collection("productions")
      .find({})
      .toArray();

    const formatted = productions.map((p: any) => ({
      id: p._id.toString(),
      recipeId: p.recipeId,
      productionQuantity: p.productionQuantity,
      scaleFactor: p.scaleFactor,
      rawCost: p.rawCost,
      profit: p.profit,
      finalCost: p.finalCost,
      batchNo: p.batchNo,
      date: p.date,
      materialPrices: p.materialPrices,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("[CostCalc] Error fetching productions:", error);
    res.status(500).json({ error: "Failed to fetch productions" });
  }
});

// POST new production
router.post("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const production = req.body as Production;

    const result = await db.collection("productions").insertOne({
      _id: new ObjectId(),
      recipeId: production.recipeId,
      productionQuantity: production.productionQuantity,
      scaleFactor: production.scaleFactor,
      rawCost: production.rawCost,
      profit: production.profit,
      finalCost: production.finalCost,
      batchNo: production.batchNo,
      date: production.date || new Date().toISOString(),
      materialPrices: production.materialPrices,
    });

    res.status(201).json({
      id: result.insertedId.toString(),
      ...production,
    });
  } catch (error) {
    console.error("[CostCalc] Error creating production:", error);
    res.status(500).json({ error: "Failed to create production" });
  }
});

// DELETE production
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;

    const result = await db
      .collection("productions")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Production not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("[CostCalc] Error deleting production:", error);
    res.status(500).json({ error: "Failed to delete production" });
  }
});

export default router;
