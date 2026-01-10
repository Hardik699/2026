import { useState } from "react";
import { useData } from "@/lib/DataContext";
import { RawMaterial, formatDate, formatCurrency, generateShortCode } from "@/lib/calculations";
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

const Materials = () => {
  const { categories, rawMaterials, addRawMaterial, updateRawMaterial, deleteRawMaterial } =
    useData();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<RawMaterial>>({
    name: "",
    price: 0,
    unit: "KG",
    categoryId: "",
    hsnCode: "",
    shortCode: "",
  });

  const handleOpenDialog = (material?: RawMaterial) => {
    if (material) {
      setFormData(material);
      setEditingId(material.id);
    } else {
      const autoCode = generateShortCode(rawMaterials);
      setFormData({
        name: "",
        price: 0,
        unit: "KG",
        categoryId: "",
        hsnCode: "",
        shortCode: autoCode,
      });
      setEditingId(null);
    }
    setOpen(true);
  };

  const handleSave = () => {
    if (
      !formData.name ||
      formData.price === undefined ||
      !formData.unit ||
      !formData.categoryId
    ) {
      alert("Please fill all required fields");
      return;
    }

    const material: RawMaterial = {
      id: editingId || Date.now().toString(),
      name: formData.name,
      price: Number(formData.price),
      unit: formData.unit,
      categoryId: formData.categoryId,
      hsnCode: formData.hsnCode || "",
      shortCode: formData.shortCode || "",
      createdAt: formData.createdAt || new Date().toISOString(),
    };

    if (editingId) {
      updateRawMaterial(editingId, material);
    } else {
      addRawMaterial(material);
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
            Raw Materials
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your ingredients and raw materials
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-gradient-to-r from-primary to-secondary hover:from-primary hover:to-secondary gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Material
        </Button>
      </div>

      {/* Materials Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Material Master</CardTitle>
          <CardDescription>
            All your raw materials with pricing information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rawMaterials.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">
                No raw materials added yet. Start by adding your first material.
              </p>
              <Button
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-primary to-secondary"
              >
                Add First Material
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Short Code</TableHead>
                    <TableHead>HSN Code</TableHead>
                    <TableHead>Created Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rawMaterials
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((material) => {
                      const category = categories.find(c => c.id === material.categoryId);
                      return (
                      <TableRow
                        key={material.id}
                        className="border-border hover:bg-card/50"
                      >
                        <TableCell className="font-semibold">
                          {material.name}
                        </TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-secondary/20 text-secondary-foreground rounded text-sm">
                            {category?.name || "Unknown"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(material.price)}
                        </TableCell>
                        <TableCell>{material.unit}</TableCell>
                        <TableCell className="font-mono text-sm font-bold text-primary">
                          {material.shortCode || "-"}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {material.hsnCode || "-"}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(material.createdAt)}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-card"
                            onClick={() => handleOpenDialog(material)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => deleteRawMaterial(material.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                    })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[500px] bg-card border-border">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Material" : "Add New Material"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the material details below"
                : "Fill in the details of your raw material"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name" className="text-foreground">
                  Material Name *
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Jira Powder"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
              <div>
                <Label htmlFor="categoryId" className="text-foreground">
                  Category *
                </Label>
                <select
                  id="categoryId"
                  value={formData.categoryId || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-input border border-border rounded text-foreground mt-1"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <p className="text-xs text-destructive mt-1">Please create categories first</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price" className="text-foreground">
                  Price per Unit *
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.price || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, price: parseFloat(e.target.value) })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
              <div>
                <Label htmlFor="unit" className="text-foreground">
                  Unit *
                </Label>
                <Input
                  id="unit"
                  placeholder="e.g., KG"
                  value={formData.unit || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="hsnCode" className="text-foreground">
                  HSN Code
                </Label>
                <Input
                  id="hsnCode"
                  placeholder="e.g., 12345"
                  value={formData.hsnCode || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, hsnCode: e.target.value })
                  }
                  className="bg-input border-border text-foreground mt-1"
                />
              </div>
              <div>
                <Label htmlFor="shortCode" className="text-foreground">
                  Short Code (Auto-Generated)
                </Label>
                <Input
                  id="shortCode"
                  placeholder="0001"
                  value={formData.shortCode || ""}
                  readOnly
                  className="bg-input border-border text-foreground mt-1 opacity-60"
                />
                <p className="text-xs text-muted-foreground mt-1">Auto-generated in sequence</p>
              </div>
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
              {editingId ? "Update Material" : "Add Material"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Materials;
