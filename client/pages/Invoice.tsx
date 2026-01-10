import { useParams, useNavigate } from "react-router-dom";
import { useData } from "@/lib/DataContext";
import {
  calculateScaledQuantity,
  formatCurrency,
  formatDate,
} from "@/lib/calculations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Download, Printer } from "lucide-react";

const Invoice = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { productions, recipes, rawMaterials } = useData();

  const production = productions.find((p) => p.id === id);
  const recipe = production ? recipes.find((r) => r.id === production.recipeId) : null;

  if (!production || !recipe) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Production not found</p>
          <Button
            onClick={() => navigate("/")}
            className="bg-gradient-to-r from-primary to-secondary"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const items = recipe.items.map((item) => {
    const material = rawMaterials.find((m) => m.id === item.materialId);
    const scaledQty = calculateScaledQuantity(item.quantity, production.scaleFactor);
    // Use stored price from production, or fall back to current price
    const materialPrice = production.materialPrices?.[item.materialId] ?? material?.price ?? 0;
    const cost = scaledQty * materialPrice;

    return {
      ...item,
      materialName: material?.name || "Unknown",
      materialPrice,
      scaledQty,
      cost,
    };
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    alert("PDF download feature will be available soon. Use Print to PDF for now.");
    handlePrint();
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Button
        variant="ghost"
        onClick={() => navigate("/")}
        className="gap-2 text-primary hover:bg-primary/10"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Button>

      {/* Invoice Card */}
      <Card className="border-border shadow-lg print:shadow-none">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5 border-b border-border">
          <div className="flex items-start justify-between">
            <div>
              <div className="w-12 h-12 bg-gradient-to-br from-neon-cyan to-primary rounded-lg flex items-center justify-center mb-4">
                <span className="text-white font-bold text-lg">FC</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground">Production Invoice</h1>
              <p className="text-muted-foreground text-sm mt-1">FoodCost Pro</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Batch Number</p>
              <p className="text-2xl font-bold text-primary">{production.batchNo}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-8 space-y-8">
          {/* Production Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Invoice Date
              </p>
              <p className="text-lg font-semibold text-foreground">
                {formatDate(production.date)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Recipe Name
              </p>
              <p className="text-lg font-semibold text-foreground">{recipe.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Recipe Code
              </p>
              <p className="font-mono text-lg font-semibold text-primary">
                {recipe.code}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Production Quantity
              </p>
              <p className="text-lg font-semibold text-foreground">
                {production.productionQuantity} {recipe.baseQuantityUnit}
              </p>
            </div>
          </div>

          {/* Scale Information */}
          <div className="border-t border-b border-border py-4 px-6 bg-card rounded-lg">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground uppercase">
                  Base Recipe
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {recipe.baseQuantity} {recipe.baseQuantityUnit}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">
                  Scale Factor
                </p>
                <p className="text-2xl font-bold text-primary">
                  {production.scaleFactor.toFixed(2)}x
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">
                  Production
                </p>
                <p className="text-lg font-semibold text-secondary">
                  {production.productionQuantity} {recipe.baseQuantityUnit}
                </p>
              </div>
            </div>
          </div>

          {/* Materials Table */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Raw Material Breakdown
            </h2>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>Material Name</TableHead>
                    <TableHead className="text-right">Qty Used</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right">Price per Unit</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, idx) => (
                    <TableRow
                      key={idx}
                      className="border-border hover:bg-card/50"
                    >
                      <TableCell className="font-medium">
                        {item.materialName}
                      </TableCell>
                      <TableCell className="text-right">
                        {item.scaledQty.toFixed(3)}
                      </TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.materialPrice)}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(item.cost)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">
                  Total Raw Material Cost
                </p>
                <p className="text-2xl font-bold text-foreground mt-2">
                  {formatCurrency(production.rawCost)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Profit</p>
                <p className="text-2xl font-bold text-neon-lime mt-2">
                  {formatCurrency(production.profit)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-border bg-gradient-to-br from-primary/10 to-secondary/10">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Final Cost</p>
                <p className="text-2xl font-bold text-foreground mt-2">
                  {formatCurrency(production.finalCost)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Calculation */}
          <div className="bg-muted/30 rounded-lg p-6 border border-border">
            <h3 className="font-semibold text-foreground mb-4">
              Calculation Details
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Total Raw Material Cost:
                </span>
                <span className="font-semibold">
                  {formatCurrency(production.rawCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Profit Amount:</span>
                <span className="font-semibold text-neon-lime">
                  {formatCurrency(production.profit)}
                </span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-semibold text-foreground">
                  Final Cost (Raw Cost - Profit):
                </span>
                <span className="font-bold text-lg">
                  {formatCurrency(production.finalCost)}
                </span>
              </div>
            </div>
          </div>

          {/* Formula Explanation */}
          <div className="text-xs text-muted-foreground space-y-1 bg-card p-4 rounded border border-border">
            <p>
              <strong>Formula Used:</strong>
            </p>
            <p>
              Scale Factor = Production Qty ({production.productionQuantity}) ÷
              Base Recipe Qty ({recipe.baseQuantity}) = {production.scaleFactor.toFixed(2)}
            </p>
            <p>
              Scaled Material Qty = Base Material Qty × Scale Factor (
              {production.scaleFactor.toFixed(2)})
            </p>
            <p>
              Final Cost = Raw Material Cost - Profit
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end print:hidden">
        <Button
          onClick={handlePrint}
          variant="outline"
          className="border-border gap-2"
        >
          <Printer className="w-4 h-4" />
          Print Invoice
        </Button>
        <Button
          onClick={handleDownload}
          className="bg-gradient-to-r from-primary to-secondary gap-2"
        >
          <Download className="w-4 h-4" />
          Download PDF
        </Button>
      </div>
    </div>
  );
};

export default Invoice;
