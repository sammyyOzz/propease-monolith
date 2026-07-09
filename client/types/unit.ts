export interface Unit {
  _id: string;
  name: string;
  floor?: string;
  description?: string;
  status: 'vacant' | 'occupied';
  property: string;
  createdAt: string;
  updatedAt: string;
}
