import { Timestamp } from 'firebase/firestore';

export interface Category {
  id?: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Material {
  id?: string;
  categoryId: string;
  name: string;
  unitCost: number;
  unitMeasure: string;
  supplier?: string;
  sku?: string;
  notes?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Design {
  id?: string;
  name: string;
  description?: string;
  laborHours: number;
  laborRate: number;
  status: 'Active' | 'Archived' | 'Development';
  imageUrl?: string; // Legacy single image
  imageUrls?: string[]; // Multiple images
  links?: DesignLink[]; // External links (Pinterest, Instagram, etc.)
  notes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DesignLink {
  url: string;
  platform?: string; // 'pinterest' | 'instagram' | 'other'
  description?: string;
}

export interface DesignMaterial {
  id?: string;
  materialId: string;
  quantity: number;
  notes?: string;
  createdAt?: Timestamp;
}

export interface Setting {
  id?: string;
  value: any;
  dataType: 'string' | 'number' | 'boolean' | 'json';
  description?: string;
  category?: string;
  updatedAt?: Timestamp;
}

export interface CostHistory {
  id?: string;
  materialId: string;
  oldCost: number;
  newCost: number;
  changedAt?: Timestamp;
  changedBy?: string;
  notes?: string;
}

export interface CostBreakdown {
  designId: string;
  designName: string;
  materialCost: number;
  laborCost: number;
  overhead: number;
  totalCost: number;
  retailPrice: number;
  profit: number;
  profitMargin: number;
  materialBreakdown: Array<{
    materialId: string;
    name: string;
    quantity: number;
    unitCost: number;
    totalCost: number;
  }>;
  calculatedAt?: Timestamp;
}

export interface ThemeDateRange {
  startDate: Timestamp;
  endDate: Timestamp;
  year: number;
}

export interface CampaignTheme {
  id?: string;
  name: string;
  description?: string;
  color: string;
  textColor?: string;
  dateRanges: ThemeDateRange[];
  isActive: boolean;
  imageUrl?: string;
  fragrances?: string[];
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CampaignNote {
  id?: string;
  date: Timestamp;
  title: string;
  description?: string;
  type: 'task' | 'note' | 'reminder';
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
