import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  AlertCircle,
  CheckCircle,
  Eye,
  Trash2,
} from "lucide-react";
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
import { RawMaterial, Category, SubCategory, Unit, Vendor } from "@shared/api";

export default function RMManagementPage() {
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [openDialog, setOpenDialog] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    categoryId: "",
    subCategoryId: "",
    vendorId: "",
  });

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    categoryId: "",
    categoryName: "",
    subCategoryId: "",
    subCategoryName: "",
    unit: "",
    hsnCode: "",
    vendorId: "",
    vendorName: "",
    quantity: "",
    price: "",
  });

  useEffect(() => {
    Promise.all([
      fetchCategories(),
      fetchUnits(),
      fetchVendors(),
      fetchRawMaterials(),
    ]);
  }, []);

  useEffect(() => {
    if (formData.categoryId) {
      fetchSubCategories(formData.categoryId);
    }
  }, [formData.categoryId]);

  useEffect(() => {
    fetchRawMaterials();
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const fetchSubCategories = async (categoryId: string) => {
    try {
      const response = await fetch(
        `/api/subcategories?categoryId=${categoryId}`,
      );
      const data = await response.json();
      if (data.success) {
        setSubCategories(data.data);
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

  const fetchVendors = async () => {
    try {
      const response = await fetch("/api/vendors");
      const data = await response.json();
      if (data.success) {
        setVendors(data.data);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const fetchRawMaterials = async () => {
    try {
      let url = "/api/rawmaterials";
      const params = new URLSearchParams();
      if (filters.categoryId) params.append("categoryId", filters.categoryId);
      if (filters.subCategoryId)
        params.append("subCategoryId", filters.subCategoryId);
      if (filters.vendorId) params.append("vendorId", filters.vendorId);
      if (params.toString()) url += "?" + params.toString();

      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setRawMaterials(data.data);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    const category = categories.find((c) => c._id === categoryId);
    setFormData({
      ...formData,
      categoryId,
      categoryName: category?.name || "",
      subCategoryId: "",
      subCategoryName: "",
    });
    fetchSubCategories(categoryId);
  };

  const handleSubCategoryChange = (subCategoryId: string) => {
    const subCategory = subCategories.find((s) => s._id === subCategoryId);
    setFormData({
      ...formData,
      subCategoryId,
      subCategoryName: subCategory?.name || "",
    });
  };

  const handleVendorChange = (vendorId: string) => {
    const vendor = vendors.find((v) => v._id === vendorId);
    setFormData({
      ...formData,
      vendorId,
      vendorName: vendor?.name || "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/rawmaterials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Raw Material created successfully!");
        setFormData({
          name: "",
          categoryId: "",
          categoryName: "",
          subCategoryId: "",
          subCategoryName: "",
          unit: "",
          hsnCode: "",
          vendorId: "",
          vendorName: "",
          quantity: "",
          price: "",
        });
        setOpenDialog(false);
        await fetchRawMaterials();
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
    if (!confirm("Are you sure you want to delete this raw material?")) return;

    try {
      const response = await fetch("/api/rawmaterials", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Raw Material deleted successfully!");
        await fetchRawMaterials();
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

      {/* Add RM Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Raw Materials</CardTitle>
              <CardDescription>
                Manage all raw materials in your system
              </CardDescription>
            </div>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add RM
              </Button>
            </DialogTrigger>
          </CardHeader>
        </Card>

        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Raw Material</DialogTitle>
            <DialogDescription>
              Add a new raw material with vendor pricing information
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* RM Name */}
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="name" className="font-medium">
                  Raw Material Name *
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Black Pepper"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  disabled={loading}
                  className="h-10"
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className="font-medium">
                  Category *
                </Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={handleCategoryChange}
                  disabled={loading}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories
                      .filter((c) => c._id)
                      .map((c) => (
                        <SelectItem key={c._id} value={c._id!}>
                          {c.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sub Category */}
              <div className="space-y-2">
                <Label htmlFor="subcategory" className="font-medium">
                  Sub-Category *
                </Label>
                <Select
                  value={formData.subCategoryId}
                  onValueChange={handleSubCategoryChange}
                  disabled={loading || !formData.categoryId}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select sub-category" />
                  </SelectTrigger>
                  <SelectContent>
                    {subCategories
                      .filter((s) => s._id)
                      .map((s) => (
                        <SelectItem key={s._id} value={s._id!}>
                          {s.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Unit */}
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
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {units
                      .filter((u) => u.shortCode && u.shortCode.trim())
                      .map((u) => (
                        <SelectItem key={u._id} value={u.shortCode!}>
                          {u.name} ({u.shortCode})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* HSN Code */}
              <div className="space-y-2">
                <Label htmlFor="hsnCode" className="font-medium">
                  HSN Code (Optional)
                </Label>
                <Input
                  id="hsnCode"
                  placeholder="HSN Code"
                  value={formData.hsnCode}
                  onChange={(e) =>
                    setFormData({ ...formData, hsnCode: e.target.value })
                  }
                  disabled={loading}
                  className="h-10"
                />
              </div>

              {/* Vendor */}
              <div className="space-y-2">
                <Label htmlFor="vendor" className="font-medium">
                  Vendor *
                </Label>
                <Select
                  value={formData.vendorId}
                  onValueChange={handleVendorChange}
                  disabled={loading}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors
                      .filter((v) => v._id)
                      .map((v) => (
                        <SelectItem key={v._id} value={v._id!}>
                          {v.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Quantity */}
              <div className="space-y-2">
                <Label htmlFor="quantity" className="font-medium">
                  Quantity *
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="0"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  disabled={loading}
                  className="h-10"
                />
              </div>

              {/* Price */}
              <div className="space-y-2">
                <Label htmlFor="price" className="font-medium">
                  Price *
                </Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="0"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  disabled={loading}
                  className="h-10"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={
                  loading ||
                  !formData.name.trim() ||
                  !formData.categoryId ||
                  !formData.subCategoryId ||
                  !formData.unit ||
                  !formData.vendorId ||
                  !formData.quantity ||
                  !formData.price
                }
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Raw Material
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filter Raw Materials</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Filter by Category */}
            <div className="space-y-2">
              <Label htmlFor="filter-category" className="text-sm">
                Category
              </Label>
              <Select
                value={filters.categoryId || "__all__"}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    categoryId: value === "__all__" ? "" : value,
                    subCategoryId: "",
                  })
                }
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All categories</SelectItem>
                  {categories
                    .filter((c) => c._id)
                    .map((c) => (
                      <SelectItem key={c._id} value={c._id!}>
                        {c.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Filter by Sub Category */}
            <div className="space-y-2">
              <Label htmlFor="filter-subcategory" className="text-sm">
                Sub-Category
              </Label>
              <Select
                value={filters.subCategoryId || "__all__"}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    subCategoryId: value === "__all__" ? "" : value,
                  })
                }
                disabled={!filters.categoryId}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All sub-categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All sub-categories</SelectItem>
                  {subCategories
                    .filter((s) => s._id)
                    .map((s) => (
                      <SelectItem key={s._id} value={s._id!}>
                        {s.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Filter by Vendor */}
            <div className="space-y-2">
              <Label htmlFor="filter-vendor" className="text-sm">
                Vendor
              </Label>
              <Select
                value={filters.vendorId || "__all__"}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    vendorId: value === "__all__" ? "" : value,
                  })
                }
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All vendors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All vendors</SelectItem>
                  {vendors
                    .filter((v) => v._id)
                    .map((v) => (
                      <SelectItem key={v._id} value={v._id!}>
                        {v.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Raw Materials Table */}
      <Card>
        <CardHeader>
          <CardTitle>Raw Materials List</CardTitle>
          <CardDescription>
            {rawMaterials.length} raw material(s) found
          </CardDescription>
        </CardHeader>

        <CardContent>
          {rawMaterials.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                No raw materials found. Create your first raw material.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Last Price</TableHead>
                    <TableHead>Last Vendor</TableHead>
                    <TableHead>Added Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rawMaterials.map((rm) => (
                    <TableRow key={rm._id}>
                      <TableCell className="font-mono font-semibold text-primary">
                        {rm.code}
                      </TableCell>
                      <TableCell className="font-medium">{rm.name}</TableCell>
                      <TableCell>{rm.categoryName}</TableCell>
                      <TableCell>{rm.unit}</TableCell>
                      <TableCell className="font-semibold">
                        ₹{rm.lastAddedPrice.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {rm.lastVendorName}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(rm.lastAddedDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" className="gap-2">
                            <Eye className="w-3 h-3" />
                            Logs
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(rm._id || "")}
                            className="gap-2 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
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
    </div>
  );
}
