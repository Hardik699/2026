/**
 * Auto-detecting API layer
 * Automatically detects available database from environment variables
 * Falls back to localStorage if no database is configured
 * 
 * Supported databases:
 * - Supabase (via VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY)
 * - Neon (via VITE_NEON_DB_URL)
 * - LocalStorage (fallback, always available)
 */

import {
  RawMaterial,
  Recipe,
  Production,
  Category,
} from "./calculations";

// Detect which database backend to use
const detectDatabaseType = (): "express" | "supabase" | "neon" | "localStorage" => {
  // Check for Express backend (always available in development)
  if (typeof window !== "undefined" && window.location.hostname) {
    return "express";
  }

  // Check for Supabase
  if (
    import.meta.env.VITE_SUPABASE_URL &&
    import.meta.env.VITE_SUPABASE_ANON_KEY
  ) {
    return "supabase";
  }

  // Check for Neon
  if (import.meta.env.VITE_NEON_DB_URL) {
    return "neon";
  }

  // Default to localStorage
  return "localStorage";
};

export const DB_TYPE = detectDatabaseType();

// Log detected database type (useful for debugging)
if (typeof window !== "undefined") {
  console.log(`[CostCalc] Using database: ${DB_TYPE}`);
}

/**
 * API Interface - Unified data access layer
 * All CRUD operations go through this interface
 */
export interface ApiService {
  // Categories
  getCategories(): Promise<Category[]>;
  addCategory(category: Category): Promise<Category>;
  updateCategory(id: string, category: Category): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  // Raw Materials
  getMaterials(): Promise<RawMaterial[]>;
  addMaterial(material: RawMaterial): Promise<RawMaterial>;
  updateMaterial(id: string, material: RawMaterial): Promise<RawMaterial>;
  deleteMaterial(id: string): Promise<void>;

  // Recipes
  getRecipes(): Promise<Recipe[]>;
  addRecipe(recipe: Recipe): Promise<Recipe>;
  updateRecipe(id: string, recipe: Recipe): Promise<Recipe>;
  deleteRecipe(id: string): Promise<void>;

  // Productions
  getProductions(): Promise<Production[]>;
  addProduction(production: Production): Promise<Production>;
  deleteProduction(id: string): Promise<void>;
}

/**
 * LocalStorage Implementation
 * This is the default/fallback implementation
 */
class LocalStorageAPI implements ApiService {
  async getCategories(): Promise<Category[]> {
    const data = localStorage.getItem("categories");
    return data ? JSON.parse(data) : [];
  }

  async addCategory(category: Category): Promise<Category> {
    const categories = await this.getCategories();
    categories.push(category);
    localStorage.setItem("categories", JSON.stringify(categories));
    return category;
  }

  async updateCategory(id: string, category: Category): Promise<Category> {
    const categories = await this.getCategories();
    const index = categories.findIndex((c) => c.id === id);
    if (index !== -1) {
      categories[index] = category;
      localStorage.setItem("categories", JSON.stringify(categories));
    }
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    const categories = await this.getCategories();
    const filtered = categories.filter((c) => c.id !== id);
    localStorage.setItem("categories", JSON.stringify(filtered));
  }

  async getMaterials(): Promise<RawMaterial[]> {
    const data = localStorage.getItem("rawMaterials");
    return data ? JSON.parse(data) : [];
  }

  async addMaterial(material: RawMaterial): Promise<RawMaterial> {
    const materials = await this.getMaterials();
    materials.push(material);
    localStorage.setItem("rawMaterials", JSON.stringify(materials));
    return material;
  }

  async updateMaterial(
    id: string,
    material: RawMaterial
  ): Promise<RawMaterial> {
    const materials = await this.getMaterials();
    const index = materials.findIndex((m) => m.id === id);
    if (index !== -1) {
      materials[index] = material;
      localStorage.setItem("rawMaterials", JSON.stringify(materials));
    }
    return material;
  }

  async deleteMaterial(id: string): Promise<void> {
    const materials = await this.getMaterials();
    const filtered = materials.filter((m) => m.id !== id);
    localStorage.setItem("rawMaterials", JSON.stringify(filtered));
  }

  async getRecipes(): Promise<Recipe[]> {
    const data = localStorage.getItem("recipes");
    return data ? JSON.parse(data) : [];
  }

  async addRecipe(recipe: Recipe): Promise<Recipe> {
    const recipes = await this.getRecipes();
    recipes.push(recipe);
    localStorage.setItem("recipes", JSON.stringify(recipes));
    return recipe;
  }

  async updateRecipe(id: string, recipe: Recipe): Promise<Recipe> {
    const recipes = await this.getRecipes();
    const index = recipes.findIndex((r) => r.id === id);
    if (index !== -1) {
      recipes[index] = recipe;
      localStorage.setItem("recipes", JSON.stringify(recipes));
    }
    return recipe;
  }

  async deleteRecipe(id: string): Promise<void> {
    const recipes = await this.getRecipes();
    const filtered = recipes.filter((r) => r.id !== id);
    localStorage.setItem("recipes", JSON.stringify(filtered));
  }

  async getProductions(): Promise<Production[]> {
    const data = localStorage.getItem("productions");
    return data ? JSON.parse(data) : [];
  }

  async addProduction(production: Production): Promise<Production> {
    const productions = await this.getProductions();
    productions.push(production);
    localStorage.setItem("productions", JSON.stringify(productions));
    return production;
  }

  async deleteProduction(id: string): Promise<void> {
    const productions = await this.getProductions();
    const filtered = productions.filter((p) => p.id !== id);
    localStorage.setItem("productions", JSON.stringify(filtered));
  }
}

/**
 * Supabase API Implementation
 * Will be implemented when Supabase is connected
 */
class SupabaseAPI implements ApiService {
  async getCategories(): Promise<Category[]> {
    // TODO: Implement Supabase REST API call
    // For now, fall back to localStorage
    return new LocalStorageAPI().getCategories();
  }

  async addCategory(category: Category): Promise<Category> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().addCategory(category);
  }

  async updateCategory(id: string, category: Category): Promise<Category> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().updateCategory(id, category);
  }

  async deleteCategory(id: string): Promise<void> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().deleteCategory(id);
  }

  async getMaterials(): Promise<RawMaterial[]> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().getMaterials();
  }

  async addMaterial(material: RawMaterial): Promise<RawMaterial> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().addMaterial(material);
  }

  async updateMaterial(
    id: string,
    material: RawMaterial
  ): Promise<RawMaterial> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().updateMaterial(id, material);
  }

  async deleteMaterial(id: string): Promise<void> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().deleteMaterial(id);
  }

  async getRecipes(): Promise<Recipe[]> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().getRecipes();
  }

  async addRecipe(recipe: Recipe): Promise<Recipe> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().addRecipe(recipe);
  }

  async updateRecipe(id: string, recipe: Recipe): Promise<Recipe> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().updateRecipe(id, recipe);
  }

  async deleteRecipe(id: string): Promise<void> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().deleteRecipe(id);
  }

  async getProductions(): Promise<Production[]> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().getProductions();
  }

  async addProduction(production: Production): Promise<Production> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().addProduction(production);
  }

  async deleteProduction(id: string): Promise<void> {
    // TODO: Implement Supabase REST API call
    return new LocalStorageAPI().deleteProduction(id);
  }
}

/**
 * Factory function to create the appropriate API service
 */
export const createApiService = (): ApiService => {
  switch (DB_TYPE) {
    case "supabase":
      return new SupabaseAPI();
    case "neon":
      // Neon also uses REST API, can use similar pattern
      return new SupabaseAPI();
    case "localStorage":
    default:
      return new LocalStorageAPI();
  }
};

// Export singleton instance
export const api = createApiService();
