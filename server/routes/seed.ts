import { RequestHandler } from "express";
import { ObjectId } from "mongodb";
import { getDatabase } from "../db";

interface SeedData {
  categories: Array<{ _id: ObjectId; name: string; description: string; createdAt: string }>;
  rawMaterials: Array<{
    _id: ObjectId;
    name: string;
    price: number;
    unit: string;
    categoryId: string;
    hsnCode: string;
    shortCode: string;
    createdAt: string;
  }>;
  recipes: Array<{
    _id: ObjectId;
    name: string;
    code: string;
    baseQuantity: number;
    baseQuantityUnit: string;
    profit: number;
    items: Array<{ materialId: string; quantity: number; unit: string }>;
    createdAt: string;
  }>;
}

export const seedDatabase: RequestHandler = async (req, res) => {
  try {
    const db = await getDatabase();

    // Clear existing data
    await db.collection("categories").deleteMany({});
    await db.collection("raw_materials").deleteMany({});
    await db.collection("recipes").deleteMany({});
    await db.collection("productions").deleteMany({});

    console.log("[CostCalc] 🗑️  Cleared all collections");

    // Create categories
    const categoryDocs: SeedData["categories"] = [
      {
        _id: new ObjectId(),
        name: "Spices",
        description: "All types of spices and seasonings",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Flour & Grains",
        description: "Flour, rice, and grain products",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Dry Fruits",
        description: "Nuts and dried fruits",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Oils & Fats",
        description: "Cooking oils and ghee",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Sweeteners",
        description: "Sugar and sweetening agents",
        createdAt: new Date().toISOString(),
      },
    ];

    const categoryResult = await db.collection("categories").insertMany(categoryDocs);
    console.log(
      `[CostCalc] ✅ Created ${categoryResult.insertedCount} categories`
    );

    // Create raw materials for Fulwadi (100kg base)
    const categoryMap: Record<string, string> = {};
    categoryDocs.forEach((cat, idx) => {
      categoryMap[cat.name] = cat._id.toString();
    });

    const materialDocs: SeedData["rawMaterials"] = [
      // Spices
      {
        _id: new ObjectId(),
        name: "Jira Powder",
        price: 350,
        unit: "KG",
        categoryId: categoryMap["Spices"],
        hsnCode: "0904",
        shortCode: "0001",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Turmeric Powder",
        price: 280,
        unit: "KG",
        categoryId: categoryMap["Spices"],
        hsnCode: "0906",
        shortCode: "0002",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Red Chili Powder",
        price: 420,
        unit: "KG",
        categoryId: categoryMap["Spices"],
        hsnCode: "0904",
        shortCode: "0003",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Coriander Powder",
        price: 320,
        unit: "KG",
        categoryId: categoryMap["Spices"],
        hsnCode: "0907",
        shortCode: "0004",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Salt",
        price: 80,
        unit: "KG",
        categoryId: categoryMap["Spices"],
        hsnCode: "2501",
        shortCode: "0005",
        createdAt: new Date().toISOString(),
      },

      // Flour & Grains
      {
        _id: new ObjectId(),
        name: "Wheat Flour",
        price: 120,
        unit: "KG",
        categoryId: categoryMap["Flour & Grains"],
        hsnCode: "1101",
        shortCode: "0006",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Rice Flour",
        price: 180,
        unit: "KG",
        categoryId: categoryMap["Flour & Grains"],
        hsnCode: "1102",
        shortCode: "0007",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Gram Flour",
        price: 200,
        unit: "KG",
        categoryId: categoryMap["Flour & Grains"],
        hsnCode: "1101",
        shortCode: "0008",
        createdAt: new Date().toISOString(),
      },

      // Dry Fruits
      {
        _id: new ObjectId(),
        name: "Peanuts",
        price: 380,
        unit: "KG",
        categoryId: categoryMap["Dry Fruits"],
        hsnCode: "1202",
        shortCode: "0009",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Almonds",
        price: 800,
        unit: "KG",
        categoryId: categoryMap["Dry Fruits"],
        hsnCode: "0802",
        shortCode: "0010",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Sesame Seeds",
        price: 450,
        unit: "KG",
        categoryId: categoryMap["Dry Fruits"],
        hsnCode: "1207",
        shortCode: "0011",
        createdAt: new Date().toISOString(),
      },

      // Oils & Fats
      {
        _id: new ObjectId(),
        name: "Refined Oil",
        price: 150,
        unit: "KG",
        categoryId: categoryMap["Oils & Fats"],
        hsnCode: "1515",
        shortCode: "0012",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Ghee",
        price: 480,
        unit: "KG",
        categoryId: categoryMap["Oils & Fats"],
        hsnCode: "0405",
        shortCode: "0013",
        createdAt: new Date().toISOString(),
      },

      // Sweeteners
      {
        _id: new ObjectId(),
        name: "White Sugar",
        price: 55,
        unit: "KG",
        categoryId: categoryMap["Sweeteners"],
        hsnCode: "1701",
        shortCode: "0014",
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Jaggery",
        price: 65,
        unit: "KG",
        categoryId: categoryMap["Sweeteners"],
        hsnCode: "1701",
        shortCode: "0015",
        createdAt: new Date().toISOString(),
      },
    ];

    const materialResult = await db.collection("raw_materials").insertMany(materialDocs);
    console.log(
      `[CostCalc] ✅ Created ${materialResult.insertedCount} raw materials`
    );

    // Create material ID map for recipes
    const materialMap: Record<string, string> = {};
    materialDocs.forEach((mat) => {
      materialMap[mat.name] = mat._id.toString();
    });

    // Create Fulwadi recipes
    const recipeDocs: SeedData["recipes"] = [
      {
        _id: new ObjectId(),
        name: "Fulwadi - Base Recipe",
        code: "RCP001",
        baseQuantity: 100,
        baseQuantityUnit: "KG",
        profit: 2500,
        items: [
          {
            materialId: materialMap["Wheat Flour"],
            quantity: 40,
            unit: "KG",
          },
          {
            materialId: materialMap["Rice Flour"],
            quantity: 15,
            unit: "KG",
          },
          {
            materialId: materialMap["Gram Flour"],
            quantity: 10,
            unit: "KG",
          },
          {
            materialId: materialMap["Peanuts"],
            quantity: 12,
            unit: "KG",
          },
          {
            materialId: materialMap["Sesame Seeds"],
            quantity: 5,
            unit: "KG",
          },
          {
            materialId: materialMap["Jaggery"],
            quantity: 12,
            unit: "KG",
          },
          {
            materialId: materialMap["Ghee"],
            quantity: 4,
            unit: "KG",
          },
          {
            materialId: materialMap["Jira Powder"],
            quantity: 0.5,
            unit: "KG",
          },
          {
            materialId: materialMap["Salt"],
            quantity: 0.5,
            unit: "KG",
          },
        ],
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Fulwadi - Premium",
        code: "RCP002",
        baseQuantity: 100,
        baseQuantityUnit: "KG",
        profit: 3500,
        items: [
          {
            materialId: materialMap["Wheat Flour"],
            quantity: 35,
            unit: "KG",
          },
          {
            materialId: materialMap["Rice Flour"],
            quantity: 18,
            unit: "KG",
          },
          {
            materialId: materialMap["Gram Flour"],
            quantity: 12,
            unit: "KG",
          },
          {
            materialId: materialMap["Peanuts"],
            quantity: 10,
            unit: "KG",
          },
          {
            materialId: materialMap["Almonds"],
            quantity: 3,
            unit: "KG",
          },
          {
            materialId: materialMap["Sesame Seeds"],
            quantity: 6,
            unit: "KG",
          },
          {
            materialId: materialMap["Jaggery"],
            quantity: 10,
            unit: "KG",
          },
          {
            materialId: materialMap["White Sugar"],
            quantity: 2,
            unit: "KG",
          },
          {
            materialId: materialMap["Ghee"],
            quantity: 5,
            unit: "KG",
          },
          {
            materialId: materialMap["Jira Powder"],
            quantity: 0.6,
            unit: "KG",
          },
          {
            materialId: materialMap["Coriander Powder"],
            quantity: 0.3,
            unit: "KG",
          },
          {
            materialId: materialMap["Salt"],
            quantity: 0.6,
            unit: "KG",
          },
        ],
        createdAt: new Date().toISOString(),
      },
      {
        _id: new ObjectId(),
        name: "Fulwadi - Spicy",
        code: "RCP003",
        baseQuantity: 100,
        baseQuantityUnit: "KG",
        profit: 2800,
        items: [
          {
            materialId: materialMap["Wheat Flour"],
            quantity: 42,
            unit: "KG",
          },
          {
            materialId: materialMap["Rice Flour"],
            quantity: 13,
            unit: "KG",
          },
          {
            materialId: materialMap["Peanuts"],
            quantity: 15,
            unit: "KG",
          },
          {
            materialId: materialMap["Sesame Seeds"],
            quantity: 4,
            unit: "KG",
          },
          {
            materialId: materialMap["Jaggery"],
            quantity: 10,
            unit: "KG",
          },
          {
            materialId: materialMap["Ghee"],
            quantity: 3,
            unit: "KG",
          },
          {
            materialId: materialMap["Jira Powder"],
            quantity: 0.8,
            unit: "KG",
          },
          {
            materialId: materialMap["Red Chili Powder"],
            quantity: 1,
            unit: "KG",
          },
          {
            materialId: materialMap["Coriander Powder"],
            quantity: 0.5,
            unit: "KG",
          },
          {
            materialId: materialMap["Turmeric Powder"],
            quantity: 0.3,
            unit: "KG",
          },
          {
            materialId: materialMap["Salt"],
            quantity: 0.7,
            unit: "KG",
          },
        ],
        createdAt: new Date().toISOString(),
      },
    ];

    const recipeResult = await db.collection("recipes").insertMany(recipeDocs);
    console.log(
      `[CostCalc] ✅ Created ${recipeResult.insertedCount} Fulwadi recipes`
    );

    res.json({
      success: true,
      message: "Database seeded successfully with Fulwadi data",
      data: {
        categoriesCreated: categoryResult.insertedCount,
        materialsCreated: materialResult.insertedCount,
        recipesCreated: recipeResult.insertedCount,
      },
    });
  } catch (error) {
    console.error("[CostCalc] Error seeding database:", error);
    res.status(500).json({ error: "Failed to seed database" });
  }
};
