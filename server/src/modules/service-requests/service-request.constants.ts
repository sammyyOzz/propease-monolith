/** Kinds of work. Also used as the services a vendor offers. */
export const SERVICE_CATEGORIES = [
  // maintenance
  'plumbing',
  'electrical',
  'carpentry',
  'painting',
  'roofing',
  'appliance-repair',
  'pest-control',
  // facility management
  'cleaning',
  'security',
  'waste-disposal',
  'power',
  'water',
  'landscaping',
  'other',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];
