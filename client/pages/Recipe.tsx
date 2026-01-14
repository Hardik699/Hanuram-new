import { useEffect, useState } from "react";
import { Plus, AlertCircle, CheckCircle, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Unit, Recipe, RawMaterial } from "@shared/api";

export default function RecipePage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [openRMDialog, setOpenRMDialog] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    batchSize: "",
    unit: "",
  });

  const [rmFormData, setRmFormData] = useState({
    rawMaterialId: "",
    quantity: "",
  });

  useEffect(() => {
    Promise.all([fetchRecipes(), fetchUnits(), fetchRawMaterials()]);
  }, []);

  const fetchRecipes = async () => {
    try {
      const response = await fetch("/api/recipes");
      const data = await response.json();
      if (data.success) {
        setRecipes(data.data);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const fetchUnits = async () => {
    try {
      const response = await fetch("/api/units");
      const data = await response.json();
      if (data.success) {
        setUnits(data.data);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const fetchRawMaterials = async () => {
    try {
      const response = await fetch("/api/rawmaterials");
      const data = await response.json();
      if (data.success) {
        setRawMaterials(data.data);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          batchSize: parseFloat(formData.batchSize),
          unit: formData.unit,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Recipe created successfully!");
        setFormData({ name: "", batchSize: "", unit: "" });
        setOpenDialog(false);
        await fetchRecipes();
      } else {
        setError(data.message || "Operation failed");
      }
    } catch (err) {
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this recipe?")) return;

    try {
      const response = await fetch("/api/recipes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Recipe deleted successfully!");
        await fetchRecipes();
      } else {
        setError(data.message || "Delete failed");
      }
    } catch (err) {
      setError("An error occurred");
    }
  };

  const handleAddRawMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecipeId) return;

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/recipes/rawmaterial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipeId: selectedRecipeId,
          rawMaterialId: rmFormData.rawMaterialId,
          quantity: parseFloat(rmFormData.quantity),
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Raw material added successfully!");
        setRmFormData({ rawMaterialId: "", quantity: "" });
        setOpenRMDialog(false);
        await fetchRecipes();
      } else {
        setError(data.message || "Operation failed");
      }
    } catch (err) {
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveRawMaterial = async (recipeId: string, rmId: string) => {
    if (!confirm("Are you sure you want to remove this raw material?")) return;

    try {
      const response = await fetch("/api/recipes/rawmaterial", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipeId, rawMaterialId: rmId }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Raw material removed successfully!");
        await fetchRecipes();
      } else {
        setError(data.message || "Delete failed");
      }
    } catch (err) {
      setError("An error occurred");
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 bg-success/10 border border-success/20 rounded-lg">
          <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
          <p className="text-sm text-success">{success}</p>
        </div>
      )}

      {/* Add Recipe Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Raw Material Costing (Recipes)</CardTitle>
              <CardDescription>
                Create and manage recipes for cost calculation
              </CardDescription>
            </div>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add Recipe
              </Button>
            </DialogTrigger>
          </CardHeader>
        </Card>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Recipe</DialogTitle>
            <DialogDescription>
              Create a new recipe for raw material costing
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="font-medium">
                Recipe Name *
              </Label>
              <Input
                id="name"
                placeholder="e.g., Garam Masala Blend"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                disabled={loading}
                className="h-10"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batchSize" className="font-medium">
                  Batch Size *
                </Label>
                <Input
                  id="batchSize"
                  type="number"
                  placeholder="0"
                  value={formData.batchSize}
                  onChange={(e) =>
                    setFormData({ ...formData, batchSize: e.target.value })
                  }
                  disabled={loading}
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit" className="font-medium">
                  Unit *
                </Label>
                <Select
                  value={formData.unit}
                  onValueChange={(value) =>
                    setFormData({ ...formData, unit: value })
                  }
                  disabled={loading}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {units
                      .filter((u) => u.shortCode && u.shortCode.trim())
                      .map((u) => (
                        <SelectItem key={u._id} value={u.shortCode!}>
                          {u.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              type="submit"
              disabled={
                loading ||
                !formData.name.trim() ||
                !formData.batchSize ||
                !formData.unit
              }
              className="w-full gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Recipe
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Recipes Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Recipes</CardTitle>
          <CardDescription>{recipes.length} recipe(s) created</CardDescription>
        </CardHeader>

        <CardContent>
          {recipes.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                No recipes created yet. Create your first recipe above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Code</TableHead>
                    <TableHead>Recipe Name</TableHead>
                    <TableHead>Batch Size</TableHead>
                    <TableHead>Total RM Cost</TableHead>
                    <TableHead>Price per Unit</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recipes.map((recipe) => (
                    <TableRow key={recipe._id}>
                      <TableCell className="font-mono font-semibold text-primary">
                        {recipe.code}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div>
                          <div>{recipe.name}</div>
                          {recipe.rawMaterials &&
                            recipe.rawMaterials.length > 0 && (
                              <div className="text-xs text-muted-foreground mt-1">
                                {recipe.rawMaterials.length} RM(s) added
                              </div>
                            )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {recipe.batchSize} {recipe.unit}
                      </TableCell>
                      <TableCell className="font-semibold">
                        ₹{recipe.totalRawMaterialCost.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-semibold text-primary">
                        ₹{recipe.pricePerUnit.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Dialog
                            open={
                              openRMDialog && selectedRecipeId === recipe._id
                            }
                            onOpenChange={(open) => {
                              setOpenRMDialog(open);
                              if (!open) setSelectedRecipeId(null);
                            }}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedRecipeId(recipe._id || null);
                                setOpenRMDialog(true);
                              }}
                              className="gap-2"
                            >
                              <Plus className="w-3 h-3" />
                              Add RM
                            </Button>

                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>
                                  Add Raw Material to {recipe.name}
                                </DialogTitle>
                                <DialogDescription>
                                  Select a raw material and specify the quantity
                                </DialogDescription>
                              </DialogHeader>

                              <form
                                onSubmit={handleAddRawMaterial}
                                className="space-y-4"
                              >
                                <div className="space-y-2">
                                  <Label
                                    htmlFor="rm-select"
                                    className="font-medium"
                                  >
                                    Raw Material *
                                  </Label>
                                  <Select
                                    value={rmFormData.rawMaterialId}
                                    onValueChange={(value) =>
                                      setRmFormData({
                                        ...rmFormData,
                                        rawMaterialId: value,
                                      })
                                    }
                                    disabled={loading}
                                  >
                                    <SelectTrigger className="h-10">
                                      <SelectValue placeholder="Select raw material" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {rawMaterials
                                        .filter((rm) => rm._id)
                                        .map((rm) => (
                                          <SelectItem
                                            key={rm._id}
                                            value={rm._id!}
                                          >
                                            {rm.name} ({rm.code})
                                          </SelectItem>
                                        ))}
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="space-y-2">
                                  <Label
                                    htmlFor="rm-quantity"
                                    className="font-medium"
                                  >
                                    Quantity *
                                  </Label>
                                  <Input
                                    id="rm-quantity"
                                    type="number"
                                    placeholder="0"
                                    value={rmFormData.quantity}
                                    onChange={(e) =>
                                      setRmFormData({
                                        ...rmFormData,
                                        quantity: e.target.value,
                                      })
                                    }
                                    disabled={loading}
                                    className="h-10"
                                  />
                                </div>

                                <Button
                                  type="submit"
                                  disabled={
                                    loading ||
                                    !rmFormData.rawMaterialId ||
                                    !rmFormData.quantity
                                  }
                                  className="w-full gap-2"
                                >
                                  <Plus className="w-4 h-4" />
                                  Add Raw Material
                                </Button>
                              </form>
                            </DialogContent>
                          </Dialog>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(recipe._id || "")}
                            className="gap-2 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recipe Raw Materials */}
      {recipes.map(
        (recipe) =>
          recipe.rawMaterials &&
          recipe.rawMaterials.length > 0 && (
            <Card key={`${recipe._id}-rm`}>
              <CardHeader>
                <CardTitle className="text-base">
                  Raw Materials - {recipe.name}
                </CardTitle>
                <CardDescription>
                  {recipe.rawMaterials.length} material(s) in this recipe
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Material Code</TableHead>
                        <TableHead>Material Name</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Total Cost</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recipe.rawMaterials.map((rm) => (
                        <TableRow key={rm._id}>
                          <TableCell className="font-mono font-semibold text-primary">
                            {rm.code}
                          </TableCell>
                          <TableCell className="font-medium">
                            {rm.name}
                          </TableCell>
                          <TableCell>
                            {rm.quantity} {rm.unit}
                          </TableCell>
                          <TableCell>₹{rm.lastAddedPrice.toFixed(2)}</TableCell>
                          <TableCell className="font-semibold">
                            ₹{(rm.quantity * rm.lastAddedPrice).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleRemoveRawMaterial(
                                  recipe._id || "",
                                  rm._id || "",
                                )
                              }
                              className="gap-2 text-destructive hover:text-destructive"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ),
      )}

      {/* Coming Soon Section */}
      <Card className="border-warning/30 bg-warning/5">
        <CardHeader>
          <CardTitle className="text-warning flex items-center gap-2">
            ⚠️ Future Features
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>The following features will be available soon:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>✅ Add raw materials to recipes</li>
            <li>Configure vendor pricing for recipe RMs</li>
            <li>Auto-calculate recipe costs</li>
            <li>View recipe history and compare versions</li>
            <li>Price change tracking and analysis</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
