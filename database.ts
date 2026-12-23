export type DbVehicleStatus = 'for_sale' | 'reserved' | 'sold';
export type DbProfileRole = 'owner' | 'sales_agent' | 'super_admin';
export type DbSaleStatus = 'completed' | 'cancelled';

export interface DbGalleryRow {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  tax_office: string | null;
  tax_number: string | null;
  plan: string;
  vehicle_limit: number;
  created_at: string;
  updated_at?: string;
}

export interface DbProfileRow {
  id: string;
  gallery_id: string;
  full_name: string | null;
  email: string | null;
  role: DbProfileRole;
  created_at: string;
  updated_at?: string;
}

export interface DbVehicleRow {
  id: string;
  gallery_id: string;
  brand: string | null;
  model: string | null;
  pkg: string | null;
  year: number | null;
  km: number;
  fuel: string | null;
  transmission: string | null;
  engine: string | null;
  color: string | null;
  plate: string | null;
  chassis_no: string | null;
  purchase_price: number;
  sale_price: number;
  purchase_date: string;
  status: DbVehicleStatus;
  photo_url: string | null;
  description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DbCustomerRow {
  id: string;
  gallery_id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DbCustomerInterestedVehicleRow {
  id: string;
  gallery_id: string;
  customer_id: string;
  vehicle_id: string;
  created_at?: string;
}

export interface DbSaleRow {
  id: string;
  gallery_id: string;
  vehicle_id: string;
  customer_id: string;
  purchase_price: number;
  total_expenses: number;
  sale_price: number;
  net_profit: number;
  sale_date: string;
  payment_method: string;
  notes: string | null;
  status: DbSaleStatus;
  cancelled_at: string | null;
  cancelled_by: string | null;
  cancellation_reason: string | null;
  created_by: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DbExpenseRow {
  id: string;
  gallery_id: string;
  vehicle_id: string | null;
  category: string;
  amount: number;
  expense_date: string;
  description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DbNotificationRow {
  id: string;
  gallery_id: string;
  title: string | null;
  message: string | null;
  date: string;
  is_read: boolean;
  created_at?: string;
}

export interface CompleteSaleRpcParams {
  p_vehicle_id: string;
  p_customer_id: string;
  p_sale_price: number;
  p_sale_date: string;
  p_payment_method: string;
  p_notes: string;
}

export interface RevertSaleRpcParams {
  p_sale_id: string;
  p_reason: string | null;
}

export interface SaveCustomerWithVehiclesRpcParams {
  p_customer_id: string | null;
  p_full_name: string;
  p_phone: string;
  p_email: string | null;
  p_address: string | null;
  p_notes: string | null;
  p_vehicle_ids: string[];
}

export interface SaveCustomerWithVehiclesRpcResult {
  customer: DbCustomerRow;
  interested_vehicle_ids: string[];
}
