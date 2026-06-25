import { Property } from "@/types/property";
import Image from "next/image";

function PropertyCard({
  property,
  onEdit,
  onDelete
}: {
  property: Property;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden hover:border-yellow-400/50 transition-colors">
      <div className="relative h-48 bg-gray-800">
        {property.images.length > 0 ? (
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            No image
          </div>
        )}
        <div className={`absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded ${
          property.isAvailable ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
        }`}>
          {property.isAvailable ? 'Available' : 'Unavailable'}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-1">{property.title}</h3>
        <p className="text-yellow-400 font-bold mb-2">${property.price.toLocaleString()}</p>
        <p className="text-gray-400 text-sm mb-3">{property.location}</p>
        <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
          <span>{property.bedrooms} beds</span>
          <span>{property.bathrooms} baths</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="flex-1 px-3 py-2 bg-yellow-400 text-black text-sm font-medium rounded hover:bg-yellow-300 transition-colors"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="flex-1 px-3 py-2 border border-red-500 text-red-500 text-sm font-medium rounded hover:bg-red-500/10 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default PropertyCard;