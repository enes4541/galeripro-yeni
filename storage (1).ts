import { requireSupabase, supabase, translateSupabaseError } from '../lib/supabase';

export const VEHICLE_PHOTOS_BUCKET = 'vehicle-photos';
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB (0004_storage.sql ile uyumlu)
export const ALLOWED_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const SIGNED_URL_EXPIRES_IN_SECONDS = 60 * 60; // 1 saat

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

export function validateVehiclePhotoFile(file: File): string | null {
  if (!ALLOWED_PHOTO_MIME_TYPES.includes(file.type as (typeof ALLOWED_PHOTO_MIME_TYPES)[number])) {
    return 'Yalnızca JPEG, PNG veya WebP formatında görsel yükleyebilirsiniz.';
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return 'Fotoğraf boyutu en fazla 5 MB olabilir.';
  }
  return null;
}

function buildSafeFileName(file: File): string {
  const ext = MIME_TO_EXT[file.type] || 'jpg';
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${id}.${ext}`;
}

/**
 * Private `vehicle-photos` bucket'ına `<gallery_id>/<vehicle_id>/<dosya>` yolu ile yükleme yapar.
 * Erişim güvenliği `0004_storage.sql` içindeki `can_access_vehicle_photo` politikası ile korunur.
 */
export async function uploadVehiclePhoto(
  galleryId: string,
  vehicleId: string,
  file: File
): Promise<{ path: string; signedUrl: string }> {
  const validationError = validateVehiclePhotoFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const client = requireSupabase();
  const objectPath = `${galleryId}/${vehicleId}/${buildSafeFileName(file)}`;

  const { error: uploadError } = await client.storage
    .from(VEHICLE_PHOTOS_BUCKET)
    .upload(objectPath, file, {
      contentType: file.type,
      upsert: false
    });

  if (uploadError) {
    throw new Error(translateSupabaseError(uploadError, 'Araç fotoğrafı yüklenemedi.'));
  }

  const signedUrl = await createSignedVehiclePhotoUrl(objectPath);
  return { path: objectPath, signedUrl };
}

export async function createSignedVehiclePhotoUrl(objectPath: string): Promise<string> {
  if (!supabase || !objectPath) return '';
  const { data, error } = await supabase.storage
    .from(VEHICLE_PHOTOS_BUCKET)
    .createSignedUrl(objectPath, SIGNED_URL_EXPIRES_IN_SECONDS);

  if (error || !data?.signedUrl) {
    return '';
  }
  return data.signedUrl;
}

export async function createSignedVehiclePhotoMap(
  paths: string[]
): Promise<Record<string, string>> {
  const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
  if (!supabase || uniquePaths.length === 0) return {};

  const { data, error } = await supabase.storage
    .from(VEHICLE_PHOTOS_BUCKET)
    .createSignedUrls(uniquePaths, SIGNED_URL_EXPIRES_IN_SECONDS);

  if (error || !data) return {};

  const map: Record<string, string> = {};
  for (const item of data) {
    if (item.path && item.signedUrl) {
      map[item.path] = item.signedUrl;
    }
  }
  return map;
}

export async function removeVehiclePhoto(objectPath: string): Promise<void> {
  if (!supabase || !objectPath) return;
  if (objectPath.startsWith('/images/') || /^https?:\/\//i.test(objectPath)) return;

  const { error } = await supabase.storage
    .from(VEHICLE_PHOTOS_BUCKET)
    .remove([objectPath]);

  if (error) {
    throw new Error(translateSupabaseError(error, 'Eski araç fotoğrafı silinemedi.'));
  }
}
