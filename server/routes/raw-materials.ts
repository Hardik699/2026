import { Router, Request, Response } from "express";
import { getDatabase } from "../db";
import { ObjectId } from "mongodb";
import { RawMaterial } from "@shared/api";

const router = Router();

// GET all raw materials
router.get("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const materials = await db
      .collection("raw_materials")
      .find({})
      .toArray();

    // Convert MongoDB _id to id for frontend compatibility
    const formatted = materials.map((m: any) => ({
      id: m._id.toString(),
      name: m.name,
      price: m.price,
      unit: m.unit,
      categoryId: m.categoryId,
      hsnCode: m.hsnCode,
      shortCode: m.shortCode,
      createdAt: m.createdAt,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("[CostCalc] Error fetching materials:", error);
    res.status(500).json({ error: "Failed to fetch materials" });
  }
});

// POST new raw material
router.post("/", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const material = req.body as RawMaterial;

    const result = await db.collection("raw_materials").insertOne({
      _id: new ObjectId(),
      name: material.name,
      price: material.price,
      unit: material.unit,
      categoryId: material.categoryId,
      hsnCode: material.hsnCode,
      shortCode: material.shortCode,
      createdAt: material.createdAt || new Date().toISOString(),
    });

    res.status(201).json({
      id: result.insertedId.toString(),
      ...material,
    });
  } catch (error) {
    console.error("[CostCalc] Error creating material:", error);
    res.status(500).json({ error: "Failed to create material" });
  }
});

// PUT update raw material
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;
    const material = req.body as RawMaterial;

    const result = await db.collection("raw_materials").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          name: material.name,
          price: material.price,
          unit: material.unit,
          categoryId: material.categoryId,
          hsnCode: material.hsnCode,
          shortCode: material.shortCode,
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Material not found" });
    }

    res.json({
      id,
      ...material,
    });
  } catch (error) {
    console.error("[CostCalc] Error updating material:", error);
    res.status(500).json({ error: "Failed to update material" });
  }
});

// DELETE raw material
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;

    const result = await db
      .collection("raw_materials")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Material not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("[CostCalc] Error deleting material:", error);
    res.status(500).json({ error: "Failed to delete material" });
  }
});

export default router;
