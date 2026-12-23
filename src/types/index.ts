export type FuelType = 'Benzin' | 'Dizel' | 'Hibrit' | 'Elektrik' | 'LPG';
export type TransmissionType = 'Otomatik' | 'Manuel' | 'Yarı Otomatik';
export type VehicleStatus = 'Satışta' | 'Rezerve' | 'Satıldı';
export type ExpenseCategory =
  | 'Araç Bakım'
  | 'Ekspertiz'
  | 'Noter'
  | 'Yakıt'
  | 'Reklam'
  | 'Diğer';
export type PaymentMethod =
  | 'Havale/EFT'
  | 'Nakit'
  | 'Kredi + Nakit'
  | 'Takas + Nakit';

export type PageId =
  | 'dashboard'
  | 'vehicles'
  | 'customers'
  | 'sales'
  | 'expenses'
  | 'reports'
  | 'settings';

export type ReportTabId =
  | 'daily'
  | 'monthly'
  | 'yearly'
  | 'vehicleProfit'
  | 'expenses'
  | 'topProfit';

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  address: string;
  taxOffice: string;
  taxNumber: string;
  plan: string;
  vehicleLimit: number;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  role: string;
}

export interface Vehicle {
  id: string;
  tenantId: string;
  brand: string;
  model: string;
  pkg: string;
  year: number;
  km: number;
  fuel: FuelType;
  transmission: TransmissionType;
  engine: string;
  color: string;
  plate: string;
  vin: string;
  purchasePrice: number;
  targetPrice: number;
  purchaseDate: string;
  status: VehicleStatus;
  /** UI tarafında gösterilecek URL (hazır stüdyo görseli veya imzalı Storage URL'si). */
  photo: string;
  /** Private Supabase Storage nesne yolu (`<gallery_id>/<vehicle_id>/<dosya>`). */
  photoPath?: string;
  description: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  interestedVehicleIds: string[];
}

export interface Sale {
  id: string;
  tenantId: string;
  vehicleId: string;
  customerId: string;
  purchasePrice: number;
  totalExpenses: number;
  salePrice: number;
  netProfit: number;
  saleDate: string;
  paymentMethod: PaymentMethod;
  notes: string;
  status?: 'completed' | 'cancelled';
  cancelledAt?: string | null;
  cancellationReason?: string | null;
}

export interface Expense {
  id: string;
  tenantId: string;
  vehicleId: string | null;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
}

export interface AppNotification {
  id: string;
  tenantId: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface GaleriProDB {
  tenants: Tenant[];
  users: UserProfile[];
  vehicles: Vehicle[];
  customers: Customer[];
  sales: Sale[];
  expenses: Expense[];
  notifications: AppNotification[];
}

export interface Session {
  userId: string;
  tenantId: string;
}
