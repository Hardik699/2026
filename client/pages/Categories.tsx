import { useState } from "react";
import { useData } from "@/lib/DataContext";
import { Category, formatDate } from "@/lib/calculations";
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
import { Plus, Trash2, Edit2 } from "lucide-react";

const Categories = () => {
  const { categories, addCategory, updateCategory, deleteCategory } = useData();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Category>>({
    name: "",
    description: "",
  });

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setFormData(category);
      setEditingId(category.id);
    } else {
      setFormData({
        name: "",
        description: "",
      });
      setEditingId(null);
    }
    setOpen(true);
  };

  const handleSave = () => {
    if (!formData.name) {
      alert("Please enter a category name");
      return;
    }

    const category: Category = {
      id: editingId || Date.now().toString(),
      name: formData.name,
      description: formData.description || "",
      createdAt: formData.createdAt || new Date().toISOString(),
    };

    if (editingId) {
      updateCategory(editingId, category);
    } else {
      addCategory(category);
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
          <h1 className="text-3xl font-bold text-foreground">
            Categories
          </h1>
          <p className="text-muted-foreground mt-1">
            Organize your raw materials by category (Food, Namkeen, Spices, etc.)
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-gradient-to-r from-primary to-secondary hover:from-primary hover:to-secondary gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </Button>
      </div>

      {/* Categories Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Category Master</CardTitle>
          <CardDescription>
            All your product categories for organizing materials
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">
                No categories added yet. Start by creating your first category.
              </p>
              <Button
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-primary to-secondary"
              >
                Create First Category
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>Category Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Created Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((category) => (
                      <TableRow
                        key={category.id}
                        className="border-border hover:bg-card/50"
                      >
                        <TableCell className="font-semibold">
                          {category.name}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {category.description || "-"}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground text-right">
                          {formatDate(category.createdAt)}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-card"
                            onClick={() => handleOpenDialog(category)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => deleteCategory(category.id)}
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
        <DialogContent className="sm:max-w-[400px] bg-card border-border">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Category" : "Add New Category"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the category details"
                : "Create a new product category"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-foreground">
                Category Name *
              </Label>
              <Input
                id="name"
                placeholder="e.g., Food, Namkeen, Spices"
                value={formData.name || ""}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="bg-input border-border text-foreground mt-1"
              />
            </div>
            <div>
              <Label htmlFor="description" className="text-foreground">
                Description (Optional)
              </Label>
              <Input
                id="description"
                placeholder="e.g., Food items for daily consumption"
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="bg-input border-border text-foreground mt-1"
              />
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
              {editingId ? "Update Category" : "Create Category"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Categories;
