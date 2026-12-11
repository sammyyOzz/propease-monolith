"use client";

import { formatLocation, formatNaira } from "@/lib/format";
import { thumbnailUrl } from "@/lib/media";
import { Property } from "@/types/property";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Pencil } from "lucide-react";

function PropertyCard({
  property,
  onEdit,
  onDelete,
}: {
  property: Property;
  onEdit?: () => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleConfirmDelete = () => {
    setIsDialogOpen(false);
    onDelete();
  };

  const handleManage = () => {
    router.push(`/properties/${property._id}`);
  };

  return (
    <>
      <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden hover:border-yellow-400/50 transition-colors">
        <div className="relative h-48 bg-gray-800">
          {property.images.length > 0 ? (
            <Image
              src={thumbnailUrl(property.images[0])}
              alt={property.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              No image
            </div>
          )}
          <div
            className={`absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded ${
              property.isAvailable
                ? "bg-green-500 text-white"
                : "bg-gray-500 text-white"
            }`}
          >
            {property.isAvailable ? "Available" : "Unavailable"}
          </div>
        </div>
        <div className="p-4">
          <h3 className="text-lg font-semibold text-white mb-1">
            {property.title}
          </h3>
          <p className="text-yellow-400 font-bold mb-2">
            {formatNaira(property.price)} <span className="text-sm font-normal text-gray-400">/ year</span>
          </p>
          <p className="text-gray-400 text-sm mb-3">{formatLocation(property.state, property.lga)}</p>
          <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
            <span className="capitalize">{property?.propertyType?.replace(/-/g, ' ')}</span>
            <span>{property.size ? `${property.size} sqm` : "—"}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleManage}
              className="flex-1 px-3 py-2 bg-yellow-400 text-black text-sm font-medium rounded hover:bg-yellow-300 transition-colors"
            >
              Manage
            </button>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
            <button
              onClick={() => onEdit?.()}
              className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-white/5 rounded transition-colors"
              aria-label="Edit property"
            >
              <Pencil size={18} />
            </button>
            <button
              onClick={() => setIsDialogOpen(true)}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
              aria-label="Delete property"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Property</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{property.title}&quot;? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="w-1/2" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" className="w-1/2" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default PropertyCard;