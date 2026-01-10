export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface RawMaterial {
  id: string;
  name: string;
  price: number; // per unit
  unit: string;
  categoryId: string; // Reference to category
  hsnCode: string;
  shortCode: string;
  createdAt: string;
}

export interface RecipeItem {
  materialId: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  name: string;
  code: string;
  baseQuantity: number; // in KG
  baseQuantityUnit: string;
  profit: number; // for base quantity
  items: RecipeItem[];
  createdAt: string;
}

export interface Production {
  id: string;
  recipeId: string;
  productionQuantity: number;
  scaleFactor: number;
  rawCost: number;
  profit: number;
  finalCost: number;
  batchNo: string;
  date: string;
  // Store material prices at time of production to prevent changes from affecting old data
  materialPrices?: Record<string, number>; // materialId -> price mapping
}

// Calculate scale factor based on production quantity vs base recipe quantity
export const calculateScaleFactor = (
  productionQty: number,
  baseRecipeQty: number
): number => {
  if (baseRecipeQty === 0) return 0;
  return productionQty / baseRecipeQty;
};

// Calculate scaled quantity for a recipe item
export const calculateScaledQuantity = (
  recipeQty: number,
  scaleFactor: number
): number => {
  return recipeQty * scaleFactor;
};

// Calculate total cost for a material in production
export const calculateMaterialCost = (
  quantity: number,
  pricePerUnit: number
): number => {
  return quantity * pricePerUnit;
};

// Calculate total raw material cost for production
export const calculateTotalRawCost = (
  materials: RawMaterial[],
  recipe: Recipe,
  scaleFactor: number
): number => {
  return recipe.items.reduce((total, item) => {
    const material = materials.find((m) => m.id === item.materialId);
    if (!material) return total;
    const scaledQty = calculateScaledQuantity(item.quantity, scaleFactor);
    const materialCost = calculateMaterialCost(scaledQty, material.price);
    return total + materialCost;
  }, 0);
};

// Calculate profit based on scale factor
export const calculateProfit = (
  recipeProfit: number,
  scaleFactor: number
): number => {
  return recipeProfit * scaleFactor;
};

// Calculate final cost (raw material cost - profit)
export const calculateFinalCost = (
  rawCost: number,
  profit: number
): number => {
  return rawCost - profit;
};

// Generate batch number
export const generateBatchNumber = (): string => {
  const date = new Date();
  const dateStr = date.toISOString().split("T")[0].replace(/-/g, "");
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `BATCH-${dateStr}-${random}`;
};

// Generate auto short code (0001, 0002, 0003, etc.)
export const generateShortCode = (existingMaterials: RawMaterial[]): string => {
  if (existingMaterials.length === 0) return "0001";

  // Get highest numeric code
  const codes = existingMaterials
    .map((m) => m.shortCode)
    .filter((code) => /^\d+$/.test(code)) // Only numeric codes
    .map((code) => parseInt(code, 10))
    .sort((a, b) => b - a);

  const nextCode = (codes[0] || 0) + 1;
  return String(nextCode).padStart(4, "0");
};

// Format currency
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

// Format date
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
