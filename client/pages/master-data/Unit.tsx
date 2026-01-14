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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Unit } from "@shared/api";

export default function UnitPage() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    shortCode: "",
  });

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      const response = await fetch("/api/units");
      const data = await response.json();
      if (data.success) {
        setUnits(data.data);
      }
    } catch (err) {
      console.error("Error fetching units:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const method = editingId ? "PUT" : "POST";
      const payload = editingId
        ? { id: editingId, ...formData }
        : formData;

      const response = await fetch("/api/units", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(
          editingId
            ? "Unit updated successfully!"
            : "Unit created successfully!"
        );
        setFormData({ name: "", shortCode: "" });
        setEditingId(null);
        await fetchUnits();
      } else {
        setError(data.message || "Operation failed");
      }
    } catch (err) {
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (unit: Unit) => {
    setFormData({
      name: unit.name,
      shortCode: unit.shortCode,
    });
    setEditingId(unit._id || null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this unit?")) return;

    try {
      const response = await fetch("/api/units", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess("Unit deleted successfully!");
        await fetchUnits();
      } else {
        setError(data.message || "Delete failed");
      }
    } catch (err) {
      setError("An error occurred during deletion");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: "", shortCode: "" });
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? "Edit Unit" : "Create Unit"}
          </CardTitle>
          <CardDescription>
            {editingId
              ? "Update unit information"
              : "Add a new unit of measurement"}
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
              {/* Unit Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="font-medium">
                  Unit Name *
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Kilogram, Liter, etc."
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  disabled={loading}
                  className="h-10"
                />
              </div>

              {/* Short Code */}
              <div className="space-y-2">
                <Label htmlFor="shortCode" className="font-medium">
                  Short Code *
                </Label>
                <Input
                  id="shortCode"
                  placeholder="e.g., kg, L, etc."
                  value={formData.shortCode}
                  onChange={(e) =>
                    setFormData({ ...formData, shortCode: e.target.value })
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
                disabled={loading || !formData.name.trim() || !formData.shortCode.trim()}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                {editingId ? "Update Unit" : "Create Unit"}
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

      {/* Units Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Units</CardTitle>
          <CardDescription>
            Manage and view all units of measurement
          </CardDescription>
        </CardHeader>

        <CardContent>
          {units.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                No units created yet. Create your first unit above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Unit Name</TableHead>
                    <TableHead>Short Code</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {units.map((unit) => (
                    <TableRow key={unit._id}>
                      <TableCell className="font-medium">
                        {unit.name}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-primary-50 text-primary">
                          {unit.shortCode}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(unit.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(unit)}
                            className="gap-2"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleDelete(unit._id || "")
                            }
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
