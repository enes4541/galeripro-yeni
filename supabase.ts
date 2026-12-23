import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

/**
 * Ortam değişkenlerinin tanımlı ve geçerli formatta olup olmadığını kontrol eder.
 * Gerçek URL veya anahtar kod içine asla sabitlenmez; service_role anahtarı kullanılmaz.
 */
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    /^https?:\/\//i.test(supabaseUrl)
);

export const SUPABASE_CONFIG = {
  isConnected: isSupabaseConfigured,
  mode: isSupabaseConfigured ? ('supabase' as const) : ('unconfigured' as const),
  projectLabel: 'GaleriProtest2'
};

/**
 * Yalnızca ortam değişkenleri tanımlıysa Supabase istemcisi oluşturulur.
 * Değişkenler eksikse uygulama çökmez ve kullanıcıya Türkçe yapılandırma uyarısı gösterilir.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
  : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase bağlantısı henüz yapılandırılmadı. Lütfen .env.local dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY değerlerini tanımlayın.'
    );
  }
  return supabase;
}

/**
 * Supabase hata nesnelerini son kullanıcıya uygun anlaşılır Türkçe mesajlara çevirir.
 */
export function translateSupabaseError(error: unknown, fallback = 'İşlem sırasında bir hata oluştu.'): string {
  const raw =
    typeof error === 'string'
      ? error
      : error && typeof error === 'object' && 'message' in error
      ? String((error as { message?: unknown }).message ?? '')
      : '';

  const lower = raw.toLowerCase();
  if (!raw) return fallback;
  if (lower.includes('invalid login credentials')) {
    return 'E-posta adresi veya şifre hatalı. Lütfen kontrol edip tekrar deneyin.';
  }
  if (lower.includes('email not confirmed')) {
    return 'E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzdaki doğrulama bağlantısına tıklayın.';
  }
  if (lower.includes('user already registered')) {
    return 'Bu e-posta adresi zaten sistemde kayıtlı.';
  }
  if (lower.includes('password should be at least')) {
    return 'Şifre en az 6 karakter olmalıdır.';
  }
  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'Bu işlem için yetkiniz bulunmuyor (veri izolasyonu/RLS koruması).';
  }
  if (lower.includes('duplicate key value') || lower.includes('unique constraint')) {
    return 'Bu kayıt zaten sistemde mevcut (tekrarlanan değer).';
  }
  if (lower.includes('foreign key constraint')) {
    return 'İlişkili kayıt bulunduğu için bu işlem gerçekleştirilemiyor.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantınızı ve Supabase URL ayarını kontrol edin.';
  }
  return raw;
}
