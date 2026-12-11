"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { urlBuilder } from "@/lib/query-builder";
import { Property } from "@/types/property";
import { Unit } from "@/types/unit";
import { Button } from "@/components/ui/button";
import MediaPicker, { MediaPreview, previewFromMedia } from "@/components/media-picker";
import { uploadFilesToCloudinary } from "@/lib/upload";
import { useAuth } from "@/lib/auth";
import { formatLabel, formatLocation, formatNaira } from "@/lib/format";
import ApplicationsTable from "../../_components/applications-table";
import ServiceRequestForm from "../../_components/service-request-form";
import ServiceRequestsTable from "../../_components/service-requests-table";
import ExpensesTable from "../../_components/expenses-table";
import InspectionsTable from "../../_components/inspections-table";
import RequestInspectionForm from "../../_components/request-inspection-form";
import DocumentsSection from "../../_components/documents-section";
import LandlordSummary from "../../_components/landlord-summary";
import StatementView from "../../_components/statement-view";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Tab = "overview" | "units" | "applications" | "maintenance" | "inspections" | "documents" | "statement";

const TABS: { value: Tab; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "units", label: "Units" },
  { value: "applications", label: "Applications" },
  { value: "maintenance", label: "Maintenance" },
  { value: "inspections", label: "Inspections" },
  { value: "documents", label: "Documents" },
  { value: "statement", label: "Statement" },
];

export default function PropertyDetailPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.id as string;
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestsVersion, setRequestsVersion] = useState(0);
  const [expensesVersion, setExpensesVersion] = useState(0);
  const [showInspectionForm, setShowInspectionForm] = useState(false);
  const [inspectionsVersion, setInspectionsVersion] = useState(0);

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
    annualRent: "",
    annualServiceCharge: "",
  });
  const [unitMedia, setUnitMedia] = useState<MediaPreview[]>([]);
  const [savingUnit, setSavingUnit] = useState(false);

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

  const handleEditUnit = (unit: Unit) => {
    setEditingUnit(unit);
    setFormData({
      name: unit.name,
      floor: unit.floor || "",
      description: unit.description || "",
      annualRent: unit.annualRent?.toString() ?? "",
      annualServiceCharge: unit.annualServiceCharge?.toString() ?? "",
    });
    setUnitMedia((unit.media ?? []).map(previewFromMedia));
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingUnit(null);
    setFormData({ name: "", floor: "", description: "", annualRent: "", annualServiceCharge: "" });
    setUnitMedia([]);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit) return;
    setSavingUnit(true);
    try {
      const newFiles = unitMedia.filter((item) => item.file).map((item) => item.file!);
      const uploaded = await uploadFilesToCloudinary(newFiles);
      const keptMedia = unitMedia.filter((item) => item.media).map((item) => item.media!);

      await api.put(urlBuilder.units.update(editingUnit._id), {
        ...formData,
        // Empty clears the unit's own rent, so it follows the property's again
        annualRent: formData.annualRent ? parseFloat(formData.annualRent) : null,
        // Only admins may set the service charge, so only they send it
        annualServiceCharge:
          isAdmin && formData.annualServiceCharge ? parseFloat(formData.annualServiceCharge) : undefined,
        media: [...keptMedia, ...uploaded],
      });
      handleCancelForm();
      await fetchUnits();
    } catch (err: any) {
      setError(err.message || "Failed to save unit");
    } finally {
      setSavingUnit(false);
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
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
          <p className="mt-4 text-gray-400">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property && !loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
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
    <div className="p-4 sm:p-6 lg:p-8">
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
      <div className="border-b border-white/10 mb-6 overflow-x-auto [scrollbar-width:none]">
        <div className="flex gap-6 sm:gap-8">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`pb-4 text-sm font-medium transition-colors relative shrink-0 whitespace-nowrap ${
                activeTab === tab.value
                  ? "text-yellow-400"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {tab.label}
              {activeTab === tab.value && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-400" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && property && <LandlordSummary propertyId={propertyId} />}
      {activeTab === "overview" && property && (
        <div className="bg-black rounded-lg border border-white/10 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Property Type</h3>
              <p className="text-white capitalize">{formatLabel(property.propertyType)}</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Usage</h3>
              <p className="text-white capitalize">{property.usage ?? "—"}</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Category</h3>
              <p className="text-white capitalize">{formatLabel(property.category)}</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Annual Rent</h3>
              <p className="text-white">{formatNaira(property.price)} / year</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Size</h3>
              <p className="text-white">{property.size ? `${property.size} sqm` : "—"}</p>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm mb-1">Location</h3>
              <p className="text-white">
                {formatLocation(property.state, property.lga, property.country)}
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
          {/* Inline Error */}
          {inlineError && (
            <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
              {inlineError}
            </div>
          )}

          {/* Unit Form */}
          {showForm && (
            <div className="mb-6 bg-white/5 border border-white/10 rounded-lg p-4">
              <h3 className="text-white font-medium mb-4">Edit Unit</h3>
              <form onSubmit={handleSubmitForm} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Annual Rent (₦)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.annualRent}
                      onChange={(e) =>
                        setFormData({ ...formData, annualRent: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400"
                      placeholder={`Property rent: ${formatNaira(property?.price ?? 0)}`}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.annualRent ? (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, annualRent: "" })}
                          className="text-yellow-400 hover:text-yellow-300"
                        >
                          Use property rent instead
                        </button>
                      ) : (
                        "Empty = uses the property's annual rent"
                      )}
                    </p>
                  </div>
                  {isAdmin && (
                    <div>
                      <label className="block text-gray-400 text-sm mb-2">Service Charge / yr (₦)</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.annualServiceCharge}
                        onChange={(e) =>
                          setFormData({ ...formData, annualServiceCharge: e.target.value })
                        }
                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400"
                        placeholder="Facility management"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Photos & Videos</label>
                  <MediaPicker
                    items={unitMedia}
                    onChange={setUnitMedia}
                    accept="image/*,video/*"
                  />
                </div>
                <div className="flex gap-4">
                  <Button type="submit" size="default" disabled={savingUnit}>
                    {savingUnit ? "Saving..." : "Update Unit"}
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
              <p className="text-gray-400 text-lg">No units available.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full stack-sm">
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
                      Annual Rent
                    </th>
                    <th className="text-left text-gray-400 text-sm font-medium py-3 px-4">
                      Status
                    </th>
                    <th className="text-left text-gray-400 text-sm font-medium py-3 px-4">
                      Tenant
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
                      <td data-label="Floor" className="py-4 px-4 text-gray-400">
                        {unit.floor || "—"}
                      </td>
                      <td data-label="Description" className="py-4 px-4 text-gray-400">
                        {unit.description || "—"}
                      </td>
                      <td data-label="Annual Rent" className="py-4 px-4 text-gray-400">
                        {unit.effectiveAnnualRent ? formatNaira(unit.effectiveAnnualRent) : "—"}
                        <span className="block text-xs text-gray-500">
                          {unit.annualRent != null ? "Own rent" : "Property rent"}
                        </span>
                        {!!unit.annualServiceCharge && (
                          <span className="block text-xs text-gray-500">
                            + {formatNaira(unit.annualServiceCharge)} service
                          </span>
                        )}
                      </td>
                      <td data-label="Status" className="py-4 px-4">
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
                      <td data-label="Tenant" className="py-4 px-4 text-gray-400">
                        {unit.tenant
                          ? `${unit.tenant.firstName} ${unit.tenant.lastName}`
                          : "—"}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex justify-end max-lg:justify-start gap-2">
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

      {/* Applications Tab */}
      {activeTab === "applications" && (
        <div className="bg-black rounded-lg border border-white/10 p-6">
          <ApplicationsTable propertyId={propertyId} canReview={isAdmin} />
        </div>
      )}

      {/* Maintenance Tab */}
      {activeTab === "maintenance" && (
        <div className="space-y-6">
          <div className="bg-black rounded-lg border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Requests</h2>
              <Button size="sm" onClick={() => setShowRequestForm(true)}>
                New request
              </Button>
            </div>
            <ServiceRequestsTable
              mode="all"
              propertyId={propertyId}
              isAdmin={isAdmin}
              refreshKey={requestsVersion}
              onChanged={() => setExpensesVersion((v) => v + 1)}
            />
          </div>
          <div className="bg-black rounded-lg border border-white/10 p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Expenses</h2>
            <ExpensesTable propertyId={propertyId} refreshKey={expensesVersion} />
          </div>
          <ServiceRequestForm
            open={showRequestForm}
            onClose={() => setShowRequestForm(false)}
            onCreated={() => setRequestsVersion((v) => v + 1)}
            propertyId={propertyId}
            units={units}
          />
        </div>
      )}

      {/* Inspections Tab */}
      {activeTab === "inspections" && (
        <div className="bg-black rounded-lg border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Inspections</h2>
            <Button size="sm" onClick={() => setShowInspectionForm(true)}>
              Request inspection
            </Button>
          </div>
          <InspectionsTable propertyId={propertyId} isAdmin={isAdmin} refreshKey={inspectionsVersion} />
          <RequestInspectionForm
            open={showInspectionForm}
            onClose={() => setShowInspectionForm(false)}
            onCreated={() => setInspectionsVersion((v) => v + 1)}
            propertyId={propertyId}
            units={units}
          />
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === "documents" && (
        <div className="bg-black rounded-lg border border-white/10 p-6">
          <DocumentsSection
            propertyId={propertyId}
            tenants={units
              .filter((unit) => unit.tenant)
              .map((unit) => ({
                _id: unit.tenant!._id,
                name: `${unit.tenant!.firstName} ${unit.tenant!.lastName} (${unit.name})`,
              }))}
          />
        </div>
      )}

      {/* Statement Tab */}
      {activeTab === "statement" && (
        <div className="bg-black rounded-lg border border-white/10 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Income & expenditure — {property?.title}
          </h2>
          <StatementView propertyId={propertyId} />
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
