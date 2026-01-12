import { useState } from "react";
import { useData } from "@/lib/DataContext";
import { formatCurrency, formatDate } from "@/lib/calculations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import {
  Eye,
  Trash2,
  Plus,
  Zap,
  Search,
  Calendar,
  RefreshCw,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Index = () => {
  const { productions, recipes, deleteProduction, isSyncing } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const getRecipeName = (recipeId: string) => {
    const recipe = recipes.find((r) => r.id === recipeId);
    return recipe ? recipe.name : "Unknown Recipe";
  };

  // Filter productions based on search and date
  const filteredProductions = productions.filter((production) => {
    const recipeName = getRecipeName(production.recipeId);
    const matchesSearch =
      recipeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      production.batchNo.toLowerCase().includes(searchQuery.toLowerCase());

    if (!filterDate) return matchesSearch;

    const productionDate = new Date(production.date)
      .toISOString()
      .split("T")[0];
    return matchesSearch && productionDate === filterDate;
  });

  const stats = [
    {
      label: "Total Productions",
      value: filteredProductions.length,
      color: "from-primary to-secondary",
    },
    {
      label: "Total Raw Cost",
      value: formatCurrency(
        filteredProductions.reduce((sum, p) => sum + p.rawCost, 0),
      ),
      color: "from-neon-pink to-accent",
    },
    {
      label: "Total Profit",
      value: formatCurrency(
        filteredProductions.reduce((sum, p) => sum + p.profit, 0),
      ),
      color: "from-neon-lime to-accent",
    },
    {
      label: "Total Final Cost",
      value: formatCurrency(
        filteredProductions.reduce((sum, p) => sum + p.finalCost, 0),
      ),
      color: "from-neon-cyan to-primary",
    },
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Production Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Track all your food production and costs
          </p>
        </div>
        <Link to="/production">
          <Button className="bg-gradient-to-r from-primary to-secondary hover:from-primary hover:to-secondary gap-2">
            <Plus className="w-4 h-4" />
            New Production
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <Card
            key={idx}
            className="bg-card border-border hover:border-primary transition-colors"
          >
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="text-2xl font-bold mt-2 text-foreground">
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by recipe name or batch number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-input border-border text-foreground flex-1"
              />
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-input border-border text-foreground flex-1"
              />
              {filterDate && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilterDate("")}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
          {(searchQuery || filterDate) && (
            <p className="text-sm text-muted-foreground mt-3">
              Showing {filteredProductions.length} of {productions.length}{" "}
              productions
            </p>
          )}
        </CardContent>
      </Card>

      {/* Productions Table */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Production History</CardTitle>
              <CardDescription>
                All your food production records with automatic cost
                calculations
              </CardDescription>
            </div>
            {isSyncing && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <style>{`
                  @keyframes rotate {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                  }
                  .sync-icon-spin {
                    animation: rotate 0.8s linear infinite;
                  }
                `}</style>
                <RefreshCw size={16} className="sync-icon-spin" />
                <span>Syncing...</span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Show empty state only if there's truly no data OR we're filtering with no results */}
          {filteredProductions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">
                {productions.length === 0
                  ? "No productions yet. Start by creating your first production."
                  : searchQuery || filterDate
                    ? "No productions match your search or filter. Try adjusting your criteria."
                    : "No productions yet. Start by creating your first production."}
              </p>
              {productions.length === 0 && (
                <Link to="/production">
                  <Button className="bg-gradient-to-r from-primary to-secondary">
                    Create First Production
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>Date</TableHead>
                    <TableHead>Batch No.</TableHead>
                    <TableHead>Recipe Name</TableHead>
                    <TableHead className="text-right">Qty (KG)</TableHead>
                    <TableHead className="text-right">Raw Cost</TableHead>
                    <TableHead className="text-right">Profit</TableHead>
                    <TableHead className="text-right">Final Cost</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProductions
                    .sort(
                      (a, b) =>
                        new Date(b.date).getTime() - new Date(a.date).getTime(),
                    )
                    .map((production) => (
                      <TableRow
                        key={production.id}
                        className="border-border hover:bg-card/50"
                      >
                        <TableCell className="font-medium">
                          {formatDate(production.date)}
                        </TableCell>
                        <TableCell className="font-mono text-sm text-primary">
                          {production.batchNo}
                        </TableCell>
                        <TableCell>
                          {getRecipeName(production.recipeId)}
                        </TableCell>
                        <TableCell className="text-right">
                          {production.productionQuantity}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(production.rawCost)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-neon-lime font-semibold">
                            {formatCurrency(production.profit)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(production.finalCost)}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Link to={`/invoice/${production.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="hover:bg-card"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => deleteProduction(production.id)}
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
    </div>
  );
};

export default Index;
