import { useState } from "react";
import { useData } from "@/lib/DataContext";
import { Recipe, RecipeItem, formatDate, formatCurrency } from "@/lib/calculations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, X } from "lucide-react";

const Recipes = () => {
  const { recipes, rawMaterials, addRecipe, updateRecipe, deleteRecipe } =
    useData();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Recipe>>({
    name: "",
    code: "",
    baseQuantity: 10,
    baseQuantityUnit: "KG",
    profit: 0,
    items: [],
  });

  const handleOpenDialog = (recipe?: Recipe) => {
    if (recipe) {
      setFormData(recipe);
      setEditingId(recipe.id);
    } else {
      const nextCode = `RCP${String(recipes.length + 1).padStart(3, "0")}`;
      setFormData({
        name: "",
        code: nextCode,
        baseQuantity: 10,
        baseQuantityUnit: "KG",
        profit: 0,
        items: [],
      });
      setEditingId(null);
    }
    setOpen(true);
  };

  const handleAddItem = () => {
    const newItems = [...(formData.items || [])];
    newItems.push({ materialId: "", quantity: 0, unit: "KG" });
    setFormData({ ...formData, items: newItems });
  };

  const handleUpdateItem = (index: number, item: RecipeItem) => {
    const newItems = [...(formData.items || [])];
    newItems[index] = item;
    setFormData({ ...formData, items: newItems });
  };

  const handleRemoveItem = (index: number) => {
    const newItems = formData.items?.filter((_, i) => i !== index) || [];
    setFormData({ ...formData, items: newItems });
  };

  const handleSave = () => {
    if (!formData.name || formData.baseQuantity === undefined || formData.profit === undefined) {
      alert("Please fill all required fields");
      return;
    }

    if ((formData.items || []).length === 0) {
      alert("Please add at least one raw material to the recipe");
      return;
    }

    const recipe: Recipe = {
      id: editingId || Date.now().toString(),
      name: formData.name,
      code: formData.code || `RCP${Date.now()}`,
      baseQuantity: Number(formData.baseQuantity),
      baseQuantityUnit: formData.baseQuantityUnit || "KG",
      profit: Number(formData.profit),
      items: formData.items || [],
      createdAt: formData.createdAt || new Date().toISOString(),
    };

    if (editingId) {
      updateRecipe(editingId, recipe);
    } else {
      addRecipe(recipe);
    }

    setOpen(false);
    setFormData({});
    setEditingId(null);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Recipes</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage your food recipes with ingredient scaling
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-gradient-to-r from-primary to-secondary hover:from-primary hover:to-secondary gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Recipe
        </Button>
      </div>

      {/* Recipes Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Recipe Master</CardTitle>
          <CardDescription>
            All your food recipes with auto-scaling capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recipes.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">
                No recipes yet. Create your first recipe to get started.
              </p>
              <Button
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-primary to-secondary"
              >
                Create First Recipe
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>Recipe Name</TableHead>
                    <TableHead>Recipe Code</TableHead>
                    <TableHead className="text-right">Base Qty</TableHead>
                    <TableHead className="text-right">Items</TableHead>
                    <TableHead className="text-right">Base Profit</TableHead>
                    <TableHead>Created Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recipes
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((recipe) => (
                      <TableRow
                        key={recipe.id}
                        className="border-border hover:bg-card/50"
                      >
                        <TableCell className="font-semibold">
                          {recipe.name}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm px-2 py-1 bg-primary/10 text-primary rounded">
                            {recipe.code}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {recipe.baseQuantity} {recipe.baseQuantityUnit}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="inline-block px-2 py-1 bg-secondary/20 text-secondary-foreground rounded text-sm">
                            {recipe.items.length} items
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-neon-lime">
                          {formatCurrency(recipe.profit)}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(recipe.createdAt)}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-card"
                            onClick={() => handleOpenDialog(recipe)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => deleteRecipe(recipe.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Recipe" : "Add New Recipe"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the recipe details and ingredients"
                : "Create a new recipe with ingredients and base profit"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="recipeName" className="text-foreground">
                  Recipe Name *
                </Label>
                <Input
                  id="recipeName"
                  placeholder="e.g., Fulwadi"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
              <div>
                <Label htmlFor="recipeCode" className="text-foreground">
                  Recipe Code
                </Label>
                <Input
                  id="recipeCode"
                  placeholder="Auto-generated"
                  value={formData.code || ""}
                  readOnly
                  className="bg-input border-border text-foreground mt-1 opacity-60"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="baseQty" className="text-foreground">
                  Base Quantity *
                </Label>
                <Input
                  id="baseQty"
                  type="number"
                  step="0.1"
                  value={formData.baseQuantity || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      baseQuantity: parseFloat(e.target.value),
                    })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
              <div>
                <Label htmlFor="baseQtyUnit" className="text-foreground">
                  Unit
                </Label>
                <Input
                  id="baseQtyUnit"
                  placeholder="KG"
                  value={formData.baseQuantityUnit || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      baseQuantityUnit: e.target.value,
                    })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
              <div>
                <Label htmlFor="profit" className="text-foreground">
                  Base Profit *
                </Label>
                <Input
                  id="profit"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.profit || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, profit: parseFloat(e.target.value) })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
            </div>

            {/* Recipe Items */}
            <div className="border-t border-border pt-4">
              <div className="flex justify-between items-center mb-3">
                <Label className="text-foreground font-semibold">
                  Recipe Ingredients *
                </Label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleAddItem}
                  className="border-primary text-primary hover:bg-primary/10"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Item
                </Button>
              </div>

              {(formData.items || []).length === 0 ? (
                <div className="p-4 bg-muted rounded text-center text-muted-foreground">
                  No ingredients added yet. Click "Add Item" to start.
                </div>
              ) : (
                <div className="space-y-3">
                  {(formData.items || []).map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-end">
                      <div className="flex-1">
                        <Label className="text-xs text-muted-foreground">
                          Material
                        </Label>
                        <select
                          value={item.materialId || ""}
                          onChange={(e) =>
                            handleUpdateItem(idx, {
                              ...item,
                              materialId: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-input border border-border rounded text-foreground text-sm"
                        >
                          <option value="">Select material</option>
                          {rawMaterials.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="w-24">
                        <Label className="text-xs text-muted-foreground">
                          Qty
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.quantity || ""}
                          onChange={(e) =>
                            handleUpdateItem(idx, {
                              ...item,
                              quantity: parseFloat(e.target.value),
                            })
                          }
                          className="bg-input border-border text-foreground text-sm"
                        />
                      </div>
                      <div className="w-24">
                        <Label className="text-xs text-muted-foreground">
                          Unit
                        </Label>
                        <Input
                          value={item.unit || ""}
                          onChange={(e) =>
                            handleUpdateItem(idx, {
                              ...item,
                              unit: e.target.value,
                            })
                          }
                          className="bg-input border-border text-foreground text-sm"
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleRemoveItem(idx)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-primary to-secondary"
            >
              {editingId ? "Update Recipe" : "Create Recipe"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Recipes;
