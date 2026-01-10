import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "@/lib/DataContext";
import {
  calculateScaleFactor,
  calculateScaledQuantity,
  calculateTotalRawCost,
  calculateProfit,
  calculateFinalCost,
  generateBatchNumber,
  formatCurrency,
  formatDate,
  Production,
} from "@/lib/calculations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowRight, CheckCircle } from "lucide-react";

const ProductionPage = () => {
  const navigate = useNavigate();
  const { recipes, rawMaterials, addProduction } = useData();
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>("");
  const [productionQty, setProductionQty] = useState<number>(0);
  const [batchNo, setBatchNo] = useState<string>(generateBatchNumber());

  const selectedRecipe = recipes.find((r) => r.id === selectedRecipeId);
  const scaleFactor = selectedRecipe
    ? calculateScaleFactor(productionQty, selectedRecipe.baseQuantity)
    : 0;
  const totalRawCost = selectedRecipe
    ? calculateTotalRawCost(rawMaterials, selectedRecipe, scaleFactor)
    : 0;
  const profit = selectedRecipe
    ? calculateProfit(selectedRecipe.profit, scaleFactor)
    : 0;
  const finalCost = calculateFinalCost(totalRawCost, profit);

  const getRecipeItems = () => {
    if (!selectedRecipe) return [];

    return selectedRecipe.items.map((item) => {
      const material = rawMaterials.find((m) => m.id === item.materialId);
      const scaledQty = calculateScaledQuantity(item.quantity, scaleFactor);
      const cost = scaledQty * (material?.price || 0);

      return {
        ...item,
        materialName: material?.name || "Unknown",
        materialPrice: material?.price || 0,
        scaledQty,
        cost,
      };
    });
  };

  const handleSubmit = () => {
    if (!selectedRecipeId || productionQty === 0) {
      alert("Please select a recipe and enter production quantity");
      return;
    }

    // Store material prices at time of production to preserve data
    const materialPrices: Record<string, number> = {};
    selectedRecipe?.items.forEach((item) => {
      const material = rawMaterials.find((m) => m.id === item.materialId);
      if (material) {
        materialPrices[item.materialId] = material.price;
      }
    });

    const production: Production = {
      id: Date.now().toString(),
      recipeId: selectedRecipeId,
      productionQuantity: productionQty,
      scaleFactor,
      rawCost: totalRawCost,
      profit,
      finalCost,
      batchNo,
      date: new Date().toISOString(),
      materialPrices,
    };

    addProduction(production);
    alert("Production added successfully!");
    navigate("/");
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Create Production
        </h1>
        <p className="text-muted-foreground mt-1">
          Select a recipe and enter production quantity. All calculations are
          automatic.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recipe Selection */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Step 1: Select Recipe</CardTitle>
              <CardDescription>
                Choose the recipe you want to produce
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recipes.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    No recipes created yet. Please create a recipe first.
                  </p>
                  <Button
                    onClick={() => navigate("/recipes")}
                    className="bg-gradient-to-r from-primary to-secondary"
                  >
                    Create Recipe
                  </Button>
                </div>
              ) : (
                <select
                  value={selectedRecipeId}
                  onChange={(e) => setSelectedRecipeId(e.target.value)}
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select a recipe...</option>
                  {recipes.map((recipe) => (
                    <option key={recipe.id} value={recipe.id}>
                      {recipe.name} (Code: {recipe.code}) - Base:{" "}
                      {recipe.baseQuantity} {recipe.baseQuantityUnit}
                    </option>
                  ))}
                </select>
              )}
            </CardContent>
          </Card>

          {/* Production Quantity */}
          {selectedRecipe && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Step 2: Enter Production Quantity</CardTitle>
                <CardDescription>
                  How much do you want to produce?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="qty" className="text-foreground">
                      Production Quantity ({selectedRecipe.baseQuantityUnit})
                    </Label>
                    <Input
                      id="qty"
                      type="number"
                      step="0.1"
                      value={productionQty || ""}
                      onChange={(e) => setProductionQty(parseFloat(e.target.value))}
                      placeholder="Enter quantity"
                      className="bg-input border-border text-foreground mt-2"
                    />
                  </div>

                  <div className="bg-secondary/10 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground">Base Recipe</p>
                    <p className="text-lg font-semibold text-foreground">
                      {selectedRecipe.baseQuantity} {selectedRecipe.baseQuantityUnit}
                    </p>
                    <ArrowRight className="w-4 h-4 text-muted-foreground my-2" />
                    <p className="text-sm text-muted-foreground">Production</p>
                    <p className="text-lg font-semibold text-secondary">
                      {productionQty} {selectedRecipe.baseQuantityUnit}
                    </p>
                  </div>

                  {productionQty > 0 && (
                    <div className="bg-primary/10 rounded-lg p-4">
                      <p className="text-sm text-muted-foreground">Scale Factor</p>
                      <p className="text-2xl font-bold text-primary">
                        {scaleFactor.toFixed(2)}x
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        All ingredients will be scaled by this factor
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Batch Number */}
          {selectedRecipe && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Batch Information</CardTitle>
              </CardHeader>
              <CardContent>
                <Label htmlFor="batchNo" className="text-foreground">
                  Batch Number
                </Label>
                <Input
                  id="batchNo"
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                  className="bg-input border-border text-foreground mt-2"
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Summary */}
        {selectedRecipe && productionQty > 0 && (
          <div className="space-y-6">
            {/* Summary Card */}
            <Card className="border-primary bg-gradient-to-br from-primary/5 to-transparent">
              <CardHeader>
                <CardTitle className="text-primary">
                  Production Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Recipe</p>
                  <p className="text-lg font-semibold text-foreground">
                    {selectedRecipe.name}
                  </p>
                </div>

                <div className="border-t border-border pt-4">
                  <p className="text-sm text-muted-foreground mb-3">
                    Calculations
                  </p>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Total Raw Cost
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatCurrency(totalRawCost)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Profit</span>
                      <span className="font-semibold text-neon-lime">
                        {formatCurrency(profit)}
                      </span>
                    </div>
                    <div className="border-t border-border pt-3 flex justify-between items-center">
                      <span className="text-sm font-semibold text-foreground">
                        Final Cost
                      </span>
                      <span className="font-bold text-lg text-foreground">
                        {formatCurrency(finalCost)}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  className="w-full bg-gradient-to-r from-primary to-secondary gap-2 mt-4"
                >
                  <CheckCircle className="w-4 h-4" />
                  Confirm Production
                </Button>
              </CardContent>
            </Card>

            {/* Ingredients Breakdown */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-base">
                  Scaled Ingredients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {getRecipeItems().map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-card rounded border border-border/50"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-sm text-foreground">
                          {item.materialName}
                        </span>
                        <span className="text-xs bg-secondary/20 text-secondary-foreground px-2 py-1 rounded">
                          {item.scaledQty.toFixed(2)} {item.unit}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-muted-foreground">
                        <span>
                          {formatCurrency(item.materialPrice)}/{item.unit}
                        </span>
                        <span className="font-semibold text-foreground">
                          {formatCurrency(item.cost)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {!selectedRecipe && (
        <Card className="border-border bg-muted/30 text-center py-12">
          <p className="text-muted-foreground">
            Select a recipe above to see production calculations and summary.
          </p>
        </Card>
      )}
    </div>
  );
};

export default ProductionPage;
