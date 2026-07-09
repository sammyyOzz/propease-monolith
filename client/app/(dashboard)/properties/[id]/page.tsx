"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { urlBuilder } from "@/lib/query-builder";
import { Property } from "@/types/property";
import { Unit } from "@/types/unit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Tab = "overview" | "units";

export default function PropertyDetailPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.id as string;

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [property, setProperty] = useState<Property | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [inlineError, setInlineError] = useState("");

  // Form state for adding/editing units
  const [showForm, setShowForm] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    floor: "",
    description: "",
  });

  // Delete confirmation dialog
  const [deleteUnitId, setDeleteUnitId] = useState<string | null>(null);

  const fetchProperty = useCallback(async () => {
    try {
      const response = await api.get<{ success: boolean; data: { property: Property } }>(
        urlBuilder.properties.get(propertyId)
      );
      setProperty(response.data.property);
    } catch (err: any) {
      setError(err.message || "Failed to load property");
    }
  }, [propertyId]);

  const fetchUnits = useCallback(async () => {
    try {
      const response = await api.get<{ success: boolean; data: { units: Unit[] } }>(
        urlBuilder.units.list({ propertyId })
      );
      setUnits(response.data.units);
    } catch (err: any) {
      setError(err.message || "Failed to load units");
    }
  }, [propertyId]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchProperty(), fetchUnits()]);
      setLoading(false);
    };
    loadData();
  }, [fetchProperty, fetchUnits]);

  const handleAddUnit = () => {
    setEditingUnit(null);
    setFormData({ name: "", floor: "", description: "" });
    setShowForm(true);
  };

  const handleEditUnit = (unit: Unit) => {
    setEditingUnit(unit);
    setFormData({
      name: unit.name,
      floor: unit.floor || "",
      description: unit.description || "",
    });
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingUnit(null);
    setFormData({ name: "", floor: "", description: "" });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUnit) {
        await api.put(urlBuilder.units.update(editingUnit._id), formData);
      } else {
        await api.post(urlBuilder.units.create(), { ...formData, propertyId });
      }
      setShowForm(false);
      setEditingUnit(null);
      setFormData({ name: "", floor: "", description: "" });
      await fetchUnits();
    } catch (err: any) {
      setError(err.message || "Failed to save unit");
    }
  };

  const handleDeleteClick = (unitId: string) => {
    setDeleteUnitId(unitId);
  };

  const handleConfirmDelete = async () => {
    if (!deleteUnitId) return;

    try {
      await api.del(urlBuilder.units.delete(deleteUnitId));
      setDeleteUnitId(null);
      await fetchUnits();
    } catch (err: any) {
      setDeleteUnitId(null);
      // Show inline error if the unit is occupied
      if (err.status === 400) {
        setInlineError(err.message || "This unit cannot be deleted because it has an active tenant. Remove the tenant first.");
        setTimeout(() => setInlineError(""), 5000);
      } else {
        setError(err.message || "Failed to delete unit");
      }
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
          <p className="mt-4 text-gray-400">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property && !loading) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">Property not found.</p>
          <Link
            href="/properties"
            className="text-yellow-400 hover:text-yellow-300 mt-4 inline-block"
          >
            Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/properties"
          className="inline-flex items-center text-gray-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft size={16} className="mr-2" />
          Back to Properties
        </Link>
        <h1 className="text-2xl font-bold text-white">{property?.title}</h1>
      </div>

      {/* Error messages */}
      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
          {error}
          <button
            onClick={() => setError("")}
            className="float-right text-red-400 hover:text-red-300"
          >
            ×
          </button>
        </div>
      )}

      {/* Tab Bar */}
      <div className="border-b border-white/10 mb-6">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-4 text-sm font-medium transition-colors relative ${
              activeTab === "overview"
                ? "text-yellow-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Overview
            {activeTab === "overview" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-400" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("units")}
            className={`pb-4 text-sm font-medium transition-colors relative ${
              activeTab === "units"
                ? "text-yellow-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Units
            {activeTab === "units" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-400" />
            )}
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && property && (
        <div className="bg-black rounded-lg border border-white/10 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Property Type</h3>
              <p className="text-white capitalize">{property.propertyType.replace(/-/g, " ")}</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Category</h3>
              <p className="text-white capitalize">{property.category.replace(/-/g, " ")}</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Price</h3>
              <p className="text-white">${property.price.toLocaleString()}</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Size</h3>
              <p className="text-white">{property.size} sqm</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Location</h3>
              <p className="text-white">
                {property.state}, {property.lga}, {property.country}
              </p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Availability</h3>
              <p className="text-white">
                {property.isAvailable ? "Available" : "Unavailable"}
              </p>
            </div>
            {property.totalUnits !== undefined && (
              <div>
                <h3 className="text-gray-400 text-sm mb-1">Total Units</h3>
                <p className="text-white">{property.totalUnits}</p>
              </div>
            )}
            {property.occupiedUnits !== undefined && (
              <div>
                <h3 className="text-gray-400 text-sm mb-1">Occupied Units</h3>
                <p className="text-white">{property.occupiedUnits}</p>
              </div>
            )}
            <div className="md:col-span-2">
              <h3 className="text-gray-400 text-sm mb-1">Description</h3>
              <p className="text-white">{property.description}</p>
            </div>
            {property.amenities && property.amenities.length > 0 && (
              <div className="md:col-span-2">
                <h3 className="text-gray-400 text-sm mb-1">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((amenity, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-white/5 text-white rounded-full text-sm"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Units Tab */}
      {activeTab === "units" && (
        <div className="bg-black rounded-lg border border-white/10 p-6">
          {/* Add Unit Button */}
          <div className="flex justify-end mb-6">
            <Button onClick={handleAddUnit} className="flex items-center gap-2">
              <Plus size={16} />
              Add Unit
            </Button>
          </div>

          {/* Inline Error */}
          {inlineError && (
            <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
              {inlineError}
            </div>
          )}

          {/* Unit Form */}
          {showForm && (
            <div className="mb-6 bg-white/5 border border-white/10 rounded-lg p-4">
              <h3 className="text-white font-medium mb-4">
                {editingUnit ? "Edit Unit" : "Add New Unit"}
              </h3>
              <form onSubmit={handleSubmitForm} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">
                      Unit Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400"
                      placeholder="e.g., Unit A, Flat 1B"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Floor</label>
                    <input
                      type="text"
                      value={formData.floor}
                      onChange={(e) =>
                        setFormData({ ...formData, floor: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400"
                      placeholder="e.g., Ground Floor, 1st Floor"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Description</label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400"
                      placeholder="Optional description"
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <Button type="submit" size="default">
                    {editingUnit ? "Update Unit" : "Create Unit"}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancelForm}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Units Table */}
          {units.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No units added yet.</p>
              <p className="text-gray-500 text-sm mt-2">
                Click &quot;Add Unit" to create your first unit.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-gray-400 text-sm font-medium py-3 px-4">
                      Name
                    </th>
                    <th className="text-left text-gray-400 text-sm font-medium py-3 px-4">
                      Floor
                    </th>
                    <th className="text-left text-gray-400 text-sm font-medium py-3 px-4">
                      Description
                    </th>
                    <th className="text-left text-gray-400 text-sm font-medium py-3 px-4">
                      Status
                    </th>
                    <th className="text-right text-gray-400 text-sm font-medium py-3 px-4">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {units.map((unit) => (
                    <tr
                      key={unit._id}
                      className="border-b border-white/10 hover:bg-white/5 transition-colors"
                    >
                      <td className="py-4 px-4 text-white">{unit.name}</td>
                      <td className="py-4 px-4 text-gray-400">
                        {unit.floor || "—"}
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        {unit.description || "—"}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                            unit.status === "vacant"
                              ? "bg-yellow-400 text-black"
                              : "bg-black text-white border border-white/20"
                          }`}
                        >
                          {unit.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEditUnit(unit)}
                            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(unit._id)}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteUnitId} onOpenChange={() => setDeleteUnitId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Unit</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this unit? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              className="w-1/2"
              onClick={() => setDeleteUnitId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="w-1/2"
              onClick={handleConfirmDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
