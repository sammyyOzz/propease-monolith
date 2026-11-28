import { CostBearer, ServiceRequestKind, ServiceRequestPriority } from '@/types/service-request';

// Mirrors the server's SERVICE_CATEGORIES
export const SERVICE_CATEGORIES: { value: string; label: string; kind: ServiceRequestKind }[] = [
  { value: 'plumbing', label: 'Plumbing', kind: 'maintenance' },
  { value: 'electrical', label: 'Electrical', kind: 'maintenance' },
  { value: 'carpentry', label: 'Carpentry', kind: 'maintenance' },
  { value: 'painting', label: 'Painting', kind: 'maintenance' },
  { value: 'roofing', label: 'Roofing', kind: 'maintenance' },
  { value: 'appliance-repair', label: 'Appliance repair', kind: 'maintenance' },
  { value: 'pest-control', label: 'Pest control', kind: 'maintenance' },
  { value: 'cleaning', label: 'Cleaning', kind: 'facility' },
  { value: 'security', label: 'Security', kind: 'facility' },
  { value: 'waste-disposal', label: 'Waste disposal', kind: 'facility' },
  { value: 'power', label: 'Power', kind: 'facility' },
  { value: 'water', label: 'Water', kind: 'facility' },
  { value: 'landscaping', label: 'Landscaping', kind: 'facility' },
];

export const categoryLabel = (value: string) =>
  SERVICE_CATEGORIES.find((c) => c.value === value)?.label ?? 'Other';

export const REQUEST_KINDS: { value: ServiceRequestKind; label: string }[] = [
  { value: 'maintenance', label: 'Maintenance (repairs)' },
  { value: 'facility', label: 'Facility management' },
];

export const PRIORITIES: { value: ServiceRequestPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const COST_BEARERS: { value: CostBearer; label: string }[] = [
  { value: 'landlord', label: 'Landlord (taken off their payout)' },
  { value: 'tenant', label: 'Tenant (billed to them)' },
  { value: 'propease', label: 'PropEase' },
];
