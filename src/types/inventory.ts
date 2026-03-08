export type SeedStatus = 'Available' | 'Low Stock' | 'Out of Stock';

export interface SeedItem {
  id: string;
  name: string;
  variety: string;
  quantity: number;
  unit: string;
  date_received: string;
  expiry_date: string;
  status: SeedStatus;
  created_at?: string;
  updated_at?: string;
}

export interface DistributionRecord {
  id: string;
  seed_id: string;
  seed_name: string;
  recipient_name: string;
  quantity: number;
  unit: string;
  date_distributed: string;
  remarks?: string;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  role?: 'admin' | 'staff';
}
