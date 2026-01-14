import { useState, useEffect } from "react";
import { Trash2, Edit2, Plus, AlertCircle, CheckCircle } from "lucide-react";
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
import { SubCategory, Category } from "@shared/api";

export default function SubCategoryPage() {
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    categoryId: "",
    categoryName: "",
    name: "",
    status: "active" as "active" | "inactive",
  });

  useEffect(() => {
    fetchCategories();
    fetchSubCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchSubCategories = async () => {
    try {
      const response = await fetch("/api/subcategories");
      const data = await response.json();
      if (data.success) {
        setSubCategories(data.data);
      }
    } catch (err) {
      console.error("Error fetching sub-categories:", err);
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    const category = categories.find((c) => c._id === categoryId);
    setFormData({
      ...formData,
      categoryId,
      categoryName: category?.name || "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const method = editingId ? "PUT" : "POST";
      const payload = editingId ? { id: editingId, ...formData } : formData;

      const response = await fetch("/api/subcategories", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(
          editingId
            ? "Sub-category updated successfully!"
            : "Sub-category created successfully!",
        );
        setFormData({
          categoryId: "",
          categoryName: "",
          name: "",
          status: "active",
        });
        setEditingId(null);
        await fetchSubCategories();
      } else {
        setError(data.message || "Operation failed");
      }
    } catch (err) {
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (subCategory: SubCategory) => {
    setFormData({
      categoryId: subCategory.categoryId,
      categoryName: subCategory.categoryName,
      name: subCategory.name,
      status: subCategory.status,
    });
    setEditingId(subCategory._id || null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this sub-category?")) return;

    try {
      const response = await fetch("/api/subcategories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Sub-category deleted successfully!");
        await fetchSubCategories();
      } else {
        setError(data.message || "Delete failed");
      }
    } catch (err) {
      setError("An error occurred during deletion");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      categoryId: "",
      categoryName: "",
      name: "",
      status: "active",
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? "Edit Sub-Category" : "Create Sub-Category"}
          </CardTitle>
          <CardDescription>
            {editingId
              ? "Update sub-category information"
              : "Add a new sub-category to your system"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories
                      .filter((c) => c._id)
                      .map((category) => (
                        <SelectItem key={category._id} value={category._id!}>
                          {category.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status" className="font-medium">
                  Status
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      status: value as "active" | "inactive",
                    })
                  }
                  disabled={loading}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sub-Category Name */}
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="name" className="font-medium">
                  Sub-Category Name *
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Black Pepper, Turmeric, etc."
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  disabled={loading}
                  className="h-10"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={
                  loading || !formData.categoryId || !formData.name.trim()
                }
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                {editingId ? "Update Sub-Category" : "Create Sub-Category"}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Sub-Categories Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Sub-Categories</CardTitle>
          <CardDescription>
            Manage and view all your sub-categories
          </CardDescription>
        </CardHeader>

        <CardContent>
          {subCategories.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                No sub-categories created yet. Create your first sub-category
                above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Sub-Category Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subCategories.map((subCategory) => (
                    <TableRow key={subCategory._id}>
                      <TableCell className="font-medium">
                        {subCategory.name}
                      </TableCell>
                      <TableCell>{subCategory.categoryName}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            subCategory.status === "active"
                              ? "bg-success/10 text-success"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {subCategory.status === "active"
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(subCategory.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(subCategory)}
                            className="gap-2"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(subCategory._id || "")}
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
    </div>
  );
}
