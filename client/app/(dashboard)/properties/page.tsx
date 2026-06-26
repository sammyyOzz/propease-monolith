"use client"

import ListProperties from "../_components/list-properties";

export default function PropertiesPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white">Properties</h1>
      <p className="mb-6">Take a look at the overview of your properties.</p>

      <ListProperties />
    </div>
  );
}
