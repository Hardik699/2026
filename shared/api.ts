/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * Category type
 */
export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

/**
 * Raw Material type
 */
export interface RawMaterial {
  id: string;
  name: string;
  price: number;
  unit: string;
  categoryId: string;
  hsnCode: string;
  shortCode: string;
  createdAt: string;
}

/**
 * Recipe Item type
 */
export interface RecipeItem {
  materialId: string;
  quantity: number;
  unit: string;
}

/**
 * Recipe type
 */
export interface Recipe {
  id: string;
  name: string;
  code: string;
  baseQuantity: number;
  baseQuantityUnit: string;
  profit: number;
  items: RecipeItem[];
  createdAt: string;
}

/**
 * Production type
 */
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
  materialPrices?: Record<string, number>;
}
