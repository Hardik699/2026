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
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncCount, setSyncCount] = useState<number>(0);

  // Ref to prevent multiple simultaneous syncs
  const isSyncingRef = useRef<boolean>(false);

  // Check database connection
  const checkDatabaseConnection = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/health", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Health check failed: ${response.status}`);
      }

      const data = await response.json();
      const connected = data.mongodb === "connected";

      setIsConnected(connected);

      if (!connected) {
        setSyncError("Database disconnected. Reconnecting...");
      } else {
        setSyncError(null);
      }

      return connected;
    } catch (error) {
      console.error("[CostCalc] Connection check failed:", error);
      setIsConnected(false);
      setSyncError(
        error instanceof Error ? error.message : "Connection check failed"
      );
      return false;
    }
  }, []);

  // Sync all data from database
  const syncAllData = useCallback(async (): Promise<void> => {
    // Skip if already syncing
    if (isSyncingRef.current || !isConnected) {
      return;
    }

    isSyncingRef.current = true;
    setIsSyncing(true);
    setSyncError(null);

    try {
      // Fetch all data in parallel
      const [cats, mats, recs, prods] = await Promise.all([
        api.getCategories(),
        api.getMaterials(),
        api.getRecipes(),
        api.getProductions(),
      ]);

      // Only update states if we got valid data
      // This prevents showing "no data" state during sync
      if (cats && Array.isArray(cats)) setCategories(cats);
      if (mats && Array.isArray(mats)) setRawMaterials(mats);
      if (recs && Array.isArray(recs)) setRecipes(recs);
      if (prods && Array.isArray(prods)) setProductions(prods);

      // Update sync metadata
      setLastSyncTime(new Date());
      setSyncCount((prev) => prev + 1);
      setSyncError(null);

      console.log("[CostCalc] Data sync completed successfully", {
        categories: cats?.length,
        materials: mats?.length,
        recipes: recs?.length,
        productions: prods?.length,
      });
    } catch (error) {
      console.error("[CostCalc] Sync error:", error);
      setSyncError(
        error instanceof Error
          ? error.message
          : "Sync failed. Reconnecting..."
      );
      // Keep existing data on sync error
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  }, [isConnected]);

  // Load data from API on mount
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
        setLastSyncTime(new Date());
      } catch (error) {
        console.error("[CostCalc] Error loading initial data:", error);
      }
    };

    loadData();

    // Check connection on mount
    checkDatabaseConnection();
  }, [checkDatabaseConnection]);

  // Connection check interval (every 5 seconds)
  useEffect(() => {
    const connectionCheckTimer = setInterval(() => {
      checkDatabaseConnection();
    }, 5000);

    return () => clearInterval(connectionCheckTimer);
  }, [checkDatabaseConnection]);

  // Auto-sync interval (every 10 seconds when connected)
  useEffect(() => {
    if (!isConnected) {
      return;
    }

    // Sync immediately on connect
    syncAllData();

    // Setup interval for subsequent syncs
    const syncTimer = setInterval(() => {
      syncAllData();
    }, 10000);

    return () => clearInterval(syncTimer);
  }, [isConnected, syncAllData]);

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
        isConnected,
        isSyncing,
        lastSyncTime,
        syncError,
        syncCount,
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
        checkDatabaseConnection,
        syncAllData,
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
