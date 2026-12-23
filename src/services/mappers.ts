import type {
  AppNotification,
  Customer,
  Expense,
  ExpenseCategory,
  FuelType,
  PaymentMethod,
  Sale,
  Tenant,
  TransmissionType,
  UserProfile,
  Vehicle,
  VehicleStatus
} from '../types';
import type {
  DbCustomerRow,
  DbExpenseRow,
  DbGalleryRow,
  DbNotificationRow,
  DbProfileRow,
  DbSaleRow,
  DbVehicleRow,
  DbVehicleStatus
} from '../types/database';
import { PRESET_PHOTOS } from '../lib/constants';

export const VEHICLE_STATUS_TO_DB: Record<VehicleStatus, DbVehicleStatus> = {
  Satışta: 'for_sale',
  Rezerve: 'reserved',
  Satıldı: 'sold'
};

export const VEHICLE_STATUS_FROM_DB: Record<DbVehicleStatus, VehicleStatus> = {
  for_sale: 'Satışta',
  reserved: 'Rezerve',
  sold: 'Satıldı'
};

const ROLE_LABELS: Record<string, string> = {
  owner: 'Galeri Sahibi',
  sales_agent: 'Satış Temsilcisi',
  super_admin: 'Süper Yönetici'
};

const FALLBACK_PHOTO = PRESET_PHOTOS[0].url;

export function isPresetOrHttpPhoto(value: string | null | undefined): boolean {
  if (!value) return false;
  return value.startsWith('/images/') || /^https?:\/\//i.test(value);
}

export function mapGalleryToTenant(row: DbGalleryRow): Tenant {
  return {
    id: row.id,
    name: row.name || '',
    phone: row.phone || '',
    address: row.address || '',
    taxOffice: row.tax_office || '',
    taxNumber: row.tax_number || '',
    plan: row.plan || 'Standart SaaS Deneme',
    vehicleLimit: Number(row.vehicle_limit) || 50,
    createdAt: row.created_at ? row.created_at.slice(0, 10) : ''
  };
}

export function mapProfileToUser(row: DbProfileRow): UserProfile {
  return {
    id: row.id,
    tenantId: row.gallery_id,
    fullName: row.full_name || '',
    email: row.email || '',
    role: ROLE_LABELS[row.role] || row.role || 'Galeri Sahibi'
  };
}

export function mapVehicleFromDb(row: DbVehicleRow, signedPhotoUrl?: string): Vehicle {
  const stored = row.photo_url || '';
  const isExternalOrPreset = isPresetOrHttpPhoto(stored);
  const photo = signedPhotoUrl || (isExternalOrPreset ? stored : FALLBACK_PHOTO);
  return {
    id: row.id,
    tenantId: row.gallery_id,
    brand: row.brand || '',
    model: row.model || '',
    pkg: row.pkg || '',
    year: Number(row.year) || new Date().getFullYear(),
    km: Number(row.km) || 0,
    fuel: (row.fuel || 'Benzin') as FuelType,
    transmission: (row.transmission || 'Otomatik') as TransmissionType,
    engine: row.engine || '',
    color: row.color || '',
    plate: row.plate || '',
    vin: row.chassis_no || '',
    purchasePrice: Number(row.purchase_price) || 0,
    targetPrice: Number(row.sale_price) || 0,
    purchaseDate: row.purchase_date ? row.purchase_date.slice(0, 10) : '',
    status: VEHICLE_STATUS_FROM_DB[row.status] ?? 'Satışta',
    photo,
    photoPath: stored && !isExternalOrPreset ? stored : undefined,
    description: row.description || ''
  };
}

export function mapVehicleToDbPayload(
  galleryId: string,
  data: Omit<Vehicle, 'id' | 'tenantId'>,
  photoStorageValue?: string | null
) {
  const resolvedPhoto =
    photoStorageValue !== undefined
      ? photoStorageValue
      : data.photoPath
      ? data.photoPath
      : isPresetOrHttpPhoto(data.photo)
      ? data.photo
      : null;

  return {
    gallery_id: galleryId,
    brand: data.brand.trim(),
    model: data.model.trim(),
    pkg: data.pkg.trim() || null,
    year: Number(data.year),
    km: Number(data.km) || 0,
    fuel: data.fuel,
    transmission: data.transmission,
    engine: data.engine.trim() || null,
    color: data.color.trim() || null,
    plate: data.plate.trim().toUpperCase(),
    chassis_no: data.vin.trim().toUpperCase() || null,
    purchase_price: Number(data.purchasePrice),
    sale_price: Number(data.targetPrice),
    purchase_date: data.purchaseDate,
    status: VEHICLE_STATUS_TO_DB[data.status] ?? 'for_sale',
    photo_url: resolvedPhoto,
    description: data.description.trim() || null
  };
}

export function mapCustomerFromDb(
  row: DbCustomerRow,
  interestedVehicleIds: string[] = []
): Customer {
  return {
    id: row.id,
    tenantId: row.gallery_id,
    fullName: row.full_name || '',
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    notes: row.notes || '',
    interestedVehicleIds
  };
}

export function mapSaleFromDb(row: DbSaleRow): Sale {
  return {
    id: row.id,
    tenantId: row.gallery_id,
    vehicleId: row.vehicle_id,
    customerId: row.customer_id,
    purchasePrice: Number(row.purchase_price) || 0,
    totalExpenses: Number(row.total_expenses) || 0,
    salePrice: Number(row.sale_price) || 0,
    netProfit: Number(row.net_profit) || 0,
    saleDate: row.sale_date ? row.sale_date.slice(0, 10) : '',
    paymentMethod: (row.payment_method || 'Havale/EFT') as PaymentMethod,
    notes: row.notes || '',
    status: row.status,
    cancelledAt: row.cancelled_at,
    cancellationReason: row.cancellation_reason
  };
}

export function mapExpenseFromDb(row: DbExpenseRow): Expense {
  return {
    id: row.id,
    tenantId: row.gallery_id,
    vehicleId: row.vehicle_id,
    category: (row.category || 'Diğer') as ExpenseCategory,
    amount: Number(row.amount) || 0,
    date: row.expense_date ? row.expense_date.slice(0, 10) : '',
    description: row.description || ''
  };
}

export function mapNotificationFromDb(row: DbNotificationRow): AppNotification {
  return {
    id: row.id,
    tenantId: row.gallery_id,
    title: row.title || '',
    message: row.message || '',
    date: row.date ? row.date.slice(0, 10) : '',
    read: Boolean(row.is_read)
  };
}
