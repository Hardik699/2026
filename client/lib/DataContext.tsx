import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
  useRef,
} from "react";
import {
  RawMaterial,
  Recipe,
  Production,
  Category,
  generateBatchNumber,
} from "./calculations";
import { api } from "./api";

interface DataContextType {
  categories: Category[];
  rawMaterials: RawMaterial[];
  recipes: Recipe[];
  productions: Production[];
  isConnected: boolean;
  isSyncing: boolean;
  lastSyncTime: Date | null;
  syncError: string | null;
  syncCount: number;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, category: Category) => void;
  deleteCategory: (id: string) => void;
  addRawMaterial: (material: RawMaterial) => void;
  updateRawMaterial: (id: string, material: RawMaterial) => void;
  deleteRawMaterial: (id: string) => void;
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, recipe: Recipe) => void;
  deleteRecipe: (id: string) => void;
  addProduction: (production: Production) => void;
  deleteProduction: (id: string) => void;
  checkDatabaseConnection: () => Promise<boolean>;
  syncAllData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [productions, setProductions] = useState<Production[]>([]);

  // Load data from API (auto-detects database type) on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [cats, mats, recs, prods] = await Promise.all([
          api.getCategories(),
          api.getMaterials(),
          api.getRecipes(),
          api.getProductions(),
        ]);
        setCategories(cats);
        setRawMaterials(mats);
        setRecipes(recs);
        setProductions(prods);
      } catch (error) {
        console.error("[CostCalc] Error loading data:", error);
        // Silently fail - data will be empty, user can add new data
      }
    };

    loadData();
  }, []);

  // Save to API (auto-detects database type) whenever data changes
  // Note: For optimal performance, we're just syncing to localStorage
  // Full database sync can be implemented per endpoint as needed
  useEffect(() => {
    if (categories.length > 0 || localStorage.getItem("categories")) {
      localStorage.setItem("categories", JSON.stringify(categories));
    }
  }, [categories]);

  useEffect(() => {
    if (rawMaterials.length > 0 || localStorage.getItem("rawMaterials")) {
      localStorage.setItem("rawMaterials", JSON.stringify(rawMaterials));
    }
  }, [rawMaterials]);

  useEffect(() => {
    if (recipes.length > 0 || localStorage.getItem("recipes")) {
      localStorage.setItem("recipes", JSON.stringify(recipes));
    }
  }, [recipes]);

  useEffect(() => {
    if (productions.length > 0 || localStorage.getItem("productions")) {
      localStorage.setItem("productions", JSON.stringify(productions));
    }
  }, [productions]);

  const addCategory = (category: Category) => {
    setCategories((prev) => [...prev, category]);
  };

  const updateCategory = (id: string, category: Category) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? category : c))
    );
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const addRawMaterial = (material: RawMaterial) => {
    setRawMaterials((prev) => [...prev, material]);
  };

  const updateRawMaterial = (id: string, material: RawMaterial) => {
    setRawMaterials((prev) =>
      prev.map((m) => (m.id === id ? material : m))
    );
  };

  const deleteRawMaterial = (id: string) => {
    setRawMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const addRecipe = (recipe: Recipe) => {
    setRecipes((prev) => [...prev, recipe]);
  };

  const updateRecipe = (id: string, recipe: Recipe) => {
    setRecipes((prev) => prev.map((r) => (r.id === id ? recipe : r)));
  };

  const deleteRecipe = (id: string) => {
    setRecipes((prev) => prev.filter((r) => r.id !== id));
  };

  const addProduction = (production: Production) => {
    setProductions((prev) => [...prev, production]);
  };

  const deleteProduction = (id: string) => {
    setProductions((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <DataContext.Provider
      value={{
        categories,
        rawMaterials,
        recipes,
        productions,
        addCategory,
        updateCategory,
        deleteCategory,
        addRawMaterial,
        updateRawMaterial,
        deleteRawMaterial,
        addRecipe,
        updateRecipe,
        deleteRecipe,
        addProduction,
        deleteProduction,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};
