import type { Session as SupabaseSession } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  requireSupabase,
  supabase,
  translateSupabaseError
} from '../lib/supabase';

export interface SignUpInput {
  galleryName: string;
  fullName: string;
  phone: string;
  email: string;
  password: string;
}

export interface AuthServiceResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
  session?: SupabaseSession | null;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthServiceResult> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      error:
        'Supabase bağlantısı henüz yapılandırılmadı (.env.local dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY gerekli).'
    };
  }
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password
  });
  if (error) {
    return { ok: false, error: translateSupabaseError(error, 'Giriş yapılamadı.') };
  }
  return { ok: true, session: data.session };
}

/**
 * Yeni kullanıcı kaydı oluşturur.
 * `options.data` içindeki `gallery_name`, `full_name`, `phone` alanları
 * veritabanındaki `public.handle_new_user()` trigger'ı tarafından okunarak
 * otomatik galeri, `owner` profil ve hoş geldiniz bildirimi oluşturulur.
 */
export async function signUpWithGallery(input: SignUpInput): Promise<AuthServiceResult> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      error:
        'Supabase bağlantısı henüz yapılandırılmadı (.env.local dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY gerekli).'
    };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'Şifre en az 6 karakter olmalıdır.' };
  }
  if (!input.galleryName.trim()) {
    return { ok: false, error: 'Galeri / firma adı zorunludur.' };
  }

  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      data: {
        gallery_name: input.galleryName.trim(),
        full_name: input.fullName.trim(),
        phone: input.phone.trim()
      }
    }
  });

  if (error) {
    return { ok: false, error: translateSupabaseError(error, 'Kayıt oluşturulamadı.') };
  }

  const needsEmailConfirmation = !data.session;
  return {
    ok: true,
    session: data.session,
    needsEmailConfirmation
  };
}

export async function signOutUser(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(translateSupabaseError(error, 'Çıkış yapılırken bir hata oluştu.'));
  }
}

export async function getActiveSession(): Promise<SupabaseSession | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(translateSupabaseError(error, 'Oturum bilgisi alınamadı.'));
  }
  return data.session;
}

export function subscribeToAuthChanges(
  callback: (session: SupabaseSession | null) => void
): () => void {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
    callback(nextSession);
  });
  return () => {
    data.subscription.unsubscribe();
  };
}
