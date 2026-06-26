import api from "@/lib/api";
import { PaginatedResponse } from "@/types/api-response";
import { Property } from "@/types/property";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import PropertyCard from "./property-card";
import PropertyForm from "./property-form";
import { useAuth } from "@/lib/auth";
import RenderIf from "@/components/render-if";
import { House } from "lucide-react";

function ListProperties() {
  const router = useRouter();

  const { user } = useAuth();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProperties = useCallback(
    async (currentPage = 1) => {
      try {
        setLoading(true);
        const response = await api.get<PaginatedResponse<Property>>(
          `/v1/properties/mine?page=${currentPage}&limit=10`,
        );
        setProperties(response.data?.data);
        setTotalPages(response.pagination?.pages);
        setPage(response.pagination?.page);
      } catch (err: any) {
        if (err.status === 401) {
          router.push("/auth/login");
        } else {
          setError(err.message || "Failed to load properties");
        }
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  useEffect(() => {
    if (user?._id) {
      fetchProperties(page);
    }
  }, [user?._id]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this property?")) {
      return;
    }

    try {
      await api.del(`/v1/properties/${id}`);
      fetchProperties(page);
    } catch (err: any) {
      setError(err.message || "Failed to delete property");
    }
  };

  const handleEdit = (property: Property) => {
    setEditingProperty(property);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingProperty(null);
    fetchProperties(page);
  };

  return (
    <div className="bg-black rounded-lg px-8 py-6">
      <div className="flex justify-between items-center mb-4">
        <p className="capitalize font-bold">your properties</p>
        <RenderIf condition={properties.length > 0}>
          <button
            onClick={() => {
              setEditingProperty(null);
              setShowForm(true);
            }}
            className="px-6 py-3 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition-colors capitalize"
          >
            add new property
          </button>
        </RenderIf>
      </div>
      <div className="border border-dashed border-white/20 p-6">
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

        {showForm && (
          <PropertyForm
            property={editingProperty}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingProperty(null);
            }}
          />
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
            <p className="mt-4 text-gray-400">Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-12">
            <div className="flex justify-center">
              <House
                size={40}
                className="bg-yellow-400 text-black p-2 rounded-full"
              />
            </div>
            <p className="text-gray-400 text-lg">
              You haven&apos;t listed any properties yet.
            </p>
            <button
              onClick={() => {
                setEditingProperty(null);
                setShowForm(true);
              }}
              className="mt-4 px-6 py-3 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition-colors"
            >
              Add Your First Property
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties?.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={property}
                  onEdit={() => handleEdit(property)}
                  onDelete={() => handleDelete(property._id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-white/20 text-white rounded hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="text-gray-400">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-white/20 text-white rounded hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ListProperties;
