import type {
  ExpenseCategory,
  FuelType,
  PaymentMethod,
  TransmissionType,
  VehicleStatus
} from '../types';

export const STORAGE_KEY = 'galeripro_saas_db_v1';
export const SESSION_KEY = 'galeripro_saas_session_v1';

export const PRESET_PHOTOS = [
  { label: 'Beyaz Sport Sedan', url: '/images/car-sedan-white.jpg' },
  { label: 'Lacivert Lüks SUV', url: '/images/car-suv-navy.jpg' },
  { label: 'Gümüş Gri Sedan', url: '/images/car-sedan-silver.jpg' },
  { label: 'Siyah Hatchback', url: '/images/car-hatch-black.jpg' }
] as const;

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Araç Bakım',
  'Ekspertiz',
  'Noter',
  'Yakıt',
  'Reklam',
  'Diğer'
];

export const FUEL_TYPES: FuelType[] = ['Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG'];

export const TRANSMISSIONS: TransmissionType[] = ['Otomatik', 'Manuel', 'Yarı Otomatik'];

export const VEHICLE_STATUSES: VehicleStatus[] = ['Satışta', 'Rezerve', 'Satıldı'];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Havale/EFT',
  'Nakit',
  'Kredi + Nakit',
  'Takas + Nakit'
];
