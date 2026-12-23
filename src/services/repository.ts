import type {
  AppNotification,
  Customer,
  Expense,
  Sale,
  Tenant,
  UserProfile,
  Vehicle
} from '../types';
import type {
  CompleteSaleRpcParams,
  DbCustomerInterestedVehicleRow,
  DbCustomerRow,
  DbExpenseRow,
  DbGalleryRow,
  DbNotificationRow,
  DbProfileRow,
  DbSaleRow,
  DbVehicleRow,
  RevertSaleRpcParams
} from '../types/database';
import { requireSupabase, translateSupabaseError } from '../lib/supabase';
import {
  isPresetOrHttpPhoto,
  mapCustomerFromDb,
  mapExpenseFromDb,
  mapGalleryToTenant,
  mapNotificationFromDb,
  mapProfileToUser,
  mapSaleFromDb,
  mapVehicleFromDb,
  mapVehicleToDbPayload
} from './mappers';
import {
  createSignedVehiclePhotoMap,
  removeVehiclePhoto,
  uploadVehiclePhoto
} from './storage';

export interface WorkspaceData {
  tenant: Tenant;
  user: UserProfile;
  vehicles: Vehicle[];
  customers: Customer[];
  sales: Sale[];
  expenses: Expense[];
  notifications: AppNotification[];
}

/**
 * Oturumdaki kullanıcının profilini, galerisini ve yalnızca o galeriye ait tüm kayıtları yükler.
 * Güvenlik katmanı: Hem istemci sorgularında `gallery_id` filtresi uygulanır hem de
 * veritabanında Supabase RLS politikaları izolasyonu zorunlu kılar.
 */
export async function fetchWorkspaceData(userId: string): Promise<WorkspaceData> {
  const client = requireSupabase();

  const { data: profileRow, error: profileErr } = await client
    .from('profiles')
    .select('id, gallery_id, full_name, email, role, created_at')
    .eq('id', userId)
    .single();

  if (profileErr || !profileRow) {
    throw new Error(
      translateSupabaseError(profileErr, 'Kullanıcı profili bulunamadı. Lütfen tekrar giriş yapın.')
    );
  }

  const profile = profileRow as DbProfileRow;
  const galleryId = profile.gallery_id;
  if (!galleryId) {
    throw new Error('Hesabınıza bağlı bir galeri kaydı bulunamadı.');
  }

  const [
    galleryRes,
    vehiclesRes,
    customersRes,
    interestedRes,
    salesRes,
    expensesRes,
    notificationsRes
  ] = await Promise.all([
    client
      .from('galleries')
      .select('id, name, phone, address, tax_office, tax_number, plan, vehicle_limit, created_at')
      .eq('id', galleryId)
      .single(),
    client
      .from('vehicles')
      .select(
        'id, gallery_id, brand, model, pkg, year, km, fuel, transmission, engine, color, plate, chassis_no, purchase_price, sale_price, purchase_date, status, photo_url, description, created_at'
      )
      .eq('gallery_id', galleryId)
      .order('created_at', { ascending: false }),
    client
      .from('customers')
      .select('id, gallery_id, full_name, phone, email, address, notes, created_at')
      .eq('gallery_id', galleryId)
      .order('created_at', { ascending: false }),
    client
      .from('customer_interested_vehicles')
      .select('id, gallery_id, customer_id, vehicle_id')
      .eq('gallery_id', galleryId),
    // İptal edilen (status = 'cancelled') kayıtlar veritabanında tarihçe olarak korunur;
    // Dashboard, Raporlar ve Satış toplamlarının doğruluğu için aktif satışlar yüklenir.
    client
      .from('sales')
      .select(
        'id, gallery_id, vehicle_id, customer_id, purchase_price, total_expenses, sale_price, net_profit, sale_date, payment_method, notes, status, cancelled_at, cancelled_by, cancellation_reason, created_by, created_at'
      )
      .eq('gallery_id', galleryId)
      .eq('status', 'completed')
      .order('sale_date', { ascending: false }),
    client
      .from('expenses')
      .select('id, gallery_id, vehicle_id, category, amount, expense_date, description, created_at')
      .eq('gallery_id', galleryId)
      .order('expense_date', { ascending: false }),
    client
      .from('notifications')
      .select('id, gallery_id, title, message, date, is_read, created_at')
      .eq('gallery_id', galleryId)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })
  ]);

  if (galleryRes.error || !galleryRes.data) {
    throw new Error(translateSupabaseError(galleryRes.error, 'Galeri bilgileri yüklenemedi.'));
  }
  if (vehiclesRes.error) {
    throw new Error(translateSupabaseError(vehiclesRes.error, 'Araç listesi yüklenemedi.'));
  }
  if (customersRes.error) {
    throw new Error(translateSupabaseError(customersRes.error, 'Müşteri listesi yüklenemedi.'));
  }
  if (interestedRes.error) {
    throw new Error(
      translateSupabaseError(interestedRes.error, 'Müşteri-araç ilişkileri yüklenemedi.')
    );
  }
  if (salesRes.error) {
    throw new Error(translateSupabaseError(salesRes.error, 'Satış kayıtları yüklenemedi.'));
  }
  if (expensesRes.error) {
    throw new Error(translateSupabaseError(expensesRes.error, 'Gider kayıtları yüklenemedi.'));
  }
  if (notificationsRes.error) {
    throw new Error(translateSupabaseError(notificationsRes.error, 'Bildirimler yüklenemedi.'));
  }

  const vehicleRows = (vehiclesRes.data || []) as DbVehicleRow[];
  const storagePaths = vehicleRows
    .map((v) => v.photo_url || '')
    .filter((p) => Boolean(p) && !isPresetOrHttpPhoto(p));
  const signedMap = await createSignedVehiclePhotoMap(storagePaths);

  const interestMap = new Map<string, string[]>();
  for (const rel of (interestedRes.data || []) as DbCustomerInterestedVehicleRow[]) {
    const existing = interestMap.get(rel.customer_id) || [];
    existing.push(rel.vehicle_id);
    interestMap.set(rel.customer_id, existing);
  }

  return {
    tenant: mapGalleryToTenant(galleryRes.data as DbGalleryRow),
    user: mapProfileToUser(profile),
    vehicles: vehicleRows.map((row) =>
      mapVehicleFromDb(row, row.photo_url ? signedMap[row.photo_url] : undefined)
    ),
    customers: ((customersRes.data || []) as DbCustomerRow[]).map((row) =>
      mapCustomerFromDb(row, interestMap.get(row.id) || [])
    ),
    sales: ((salesRes.data || []) as DbSaleRow[]).map(mapSaleFromDb),
    expenses: ((expensesRes.data || []) as DbExpenseRow[]).map(mapExpenseFromDb),
    notifications: ((notificationsRes.data || []) as DbNotificationRow[]).map(mapNotificationFromDb)
  };
}

export async function createNotificationRecord(
  galleryId: string,
  title: string,
  message: string
): Promise<{ ok: boolean; error?: string }> {
  const client = requireSupabase();
  const { error } = await client.from('notifications').insert({
    gallery_id: galleryId,
    title,
    message,
    is_read: false
  });

  if (error) {
    const translated = translateSupabaseError(error, 'Bildirim kaydı oluşturulamadı.');
    // Bildirim hatası ana araç/müşteri işlemini başarısız gibi gösterip mükerrer kayıt
    // oluşturulmasına yol açmamalı; yalnızca konsola uyarı olarak kaydedilir.
    console.warn('[GaleriPro] Bildirim eklenemedi:', translated);
    return { ok: false, error: translated };
  }

  return { ok: true };
}

export async function markAllNotificationsAsRead(galleryId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('notifications')
    .update({ is_read: true })
    .eq('gallery_id', galleryId)
    .eq('is_read', false);

  if (error) {
    throw new Error(translateSupabaseError(error, 'Bildirimler güncellenemedi.'));
  }
}

export async function saveVehicleRecord(
  galleryId: string,
  data: Omit<Vehicle, 'id' | 'tenantId'>,
  options?: { existingId?: string; photoFile?: File | null; previousPhotoPath?: string }
): Promise<Vehicle> {
  const client = requireSupabase();
  const existingId = options?.existingId;
  const photoFile = options?.photoFile ?? null;
  const previousPhotoPath = options?.previousPhotoPath;

  let savedRow: DbVehicleRow;
  let signedPhotoUrl: string | undefined;

  if (existingId) {
    let nextPhotoValue: string | null | undefined;
    if (photoFile) {
      const uploaded = await uploadVehiclePhoto(galleryId, existingId, photoFile);
      nextPhotoValue = uploaded.path;
      signedPhotoUrl = uploaded.signedUrl;
    } else if (data.photoPath && !isPresetOrHttpPhoto(data.photo)) {
      nextPhotoValue = data.photoPath;
    } else if (isPresetOrHttpPhoto(data.photo)) {
      nextPhotoValue = data.photo;
    }

    const payload = mapVehicleToDbPayload(galleryId, data, nextPhotoValue);
    const { data: updated, error } = await client
      .from('vehicles')
      .update(payload)
      .eq('id', existingId)
      .eq('gallery_id', galleryId)
      .select()
      .single();

    if (error || !updated) {
      // Yeni yüklenen fotoğraf sahipsiz kalmasın; eski fotoğraf korunur.
      if (photoFile && nextPhotoValue) {
        await removeVehiclePhoto(nextPhotoValue).catch(() => {});
      }
      throw new Error(translateSupabaseError(error, 'Araç bilgileri güncellenemedi.'));
    }
    savedRow = updated as DbVehicleRow;

    if (previousPhotoPath && previousPhotoPath !== savedRow.photo_url) {
      await removeVehiclePhoto(previousPhotoPath).catch((err) => {
        console.warn('[GaleriPro] Eski araç fotoğrafı silinemedi:', translateSupabaseError(err));
      });
    }

    await createNotificationRecord(
      galleryId,
      'Araç Güncellendi',
      `${data.brand} ${data.model} (${data.plate.toUpperCase()}) bilgileri güncellendi.`
    );
  } else {
    const initialPayload = mapVehicleToDbPayload(
      galleryId,
      data,
      photoFile ? null : isPresetOrHttpPhoto(data.photo) ? data.photo : null
    );

    const { data: inserted, error } = await client
      .from('vehicles')
      .insert(initialPayload)
      .select()
      .single();

    if (error || !inserted) {
      throw new Error(translateSupabaseError(error, 'Yeni araç eklenemedi.'));
    }
    savedRow = inserted as DbVehicleRow;

    if (photoFile) {
      let uploadedPath: string | null = null;
      try {
        const uploaded = await uploadVehiclePhoto(galleryId, savedRow.id, photoFile);
        uploadedPath = uploaded.path;
        signedPhotoUrl = uploaded.signedUrl;

        const { data: withPhoto, error: photoErr } = await client
          .from('vehicles')
          .update({ photo_url: uploaded.path })
          .eq('id', savedRow.id)
          .eq('gallery_id', galleryId)
          .select()
          .single();

        if (photoErr || !withPhoto) {
          throw new Error(translateSupabaseError(photoErr, 'Araç fotoğrafı kaydedilemedi.'));
        }
        savedRow = withPhoto as DbVehicleRow;
      } catch (uploadOrUpdateErr) {
        // Geri alma: Yükleme veya güncelleme başarısızsa eksik araç kaydı ve sahipsiz dosya bırakılmaz.
        if (uploadedPath) {
          await removeVehiclePhoto(uploadedPath).catch(() => {});
        }
        await client
          .from('vehicles')
          .delete()
          .eq('id', savedRow.id)
          .eq('gallery_id', galleryId);
        throw uploadOrUpdateErr instanceof Error
          ? uploadOrUpdateErr
          : new Error(translateSupabaseError(uploadOrUpdateErr, 'Araç fotoğrafı yüklenemedi.'));
      }
    }

    await createNotificationRecord(
      galleryId,
      'Yeni Araç Eklendi',
      `${data.brand} ${data.model} (${data.plate.toUpperCase()}) stoğa eklendi.`
    );
  }

  return mapVehicleFromDb(savedRow, signedPhotoUrl);
}

export async function deleteVehicleRecord(
  galleryId: string,
  vehicleId: string,
  photoPath?: string
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('vehicles')
    .delete()
    .eq('id', vehicleId)
    .eq('gallery_id', galleryId);

  if (error) {
    throw new Error(translateSupabaseError(error, 'Araç silinemedi (satış geçmişi olabilir).'));
  }

  if (photoPath) {
    await removeVehiclePhoto(photoPath).catch(() => {});
  }
}

export async function saveCustomerRecord(
  galleryId: string,
  data: Omit<Customer, 'id' | 'tenantId'>,
  existingId?: string
): Promise<Customer> {
  const client = requireSupabase();
  const payload = {
    gallery_id: galleryId,
    full_name: data.fullName.trim(),
    phone: data.phone.trim(),
    email: data.email.trim() || null,
    address: data.address.trim() || null,
    notes: data.notes.trim() || null
  };

  let row: DbCustomerRow;
  if (existingId) {
    const { data: updated, error } = await client
      .from('customers')
      .update(payload)
      .eq('id', existingId)
      .eq('gallery_id', galleryId)
      .select()
      .single();

    if (error || !updated) {
      throw new Error(translateSupabaseError(error, 'Müşteri bilgileri güncellenemedi.'));
    }
    row = updated as DbCustomerRow;
  } else {
    const { data: inserted, error } = await client
      .from('customers')
      .insert(payload)
      .select()
      .single();

    if (error || !inserted) {
      throw new Error(translateSupabaseError(error, 'Müşteri eklenemedi.'));
    }
    row = inserted as DbCustomerRow;

    await createNotificationRecord(
      galleryId,
      'Yeni Müşteri',
      `${data.fullName.trim()} müşteri listesine eklendi.`
    );
  }

  // İlgilenilen araçlar normalize `customer_interested_vehicles` tablosunda saklanır.
  const { error: clearErr } = await client
    .from('customer_interested_vehicles')
    .delete()
    .eq('gallery_id', galleryId)
    .eq('customer_id', row.id);

  if (clearErr) {
    throw new Error(
      translateSupabaseError(clearErr, 'Müşteri araç tercihleri güncellenemedi.')
    );
  }

  const uniqueVehicleIds = Array.from(new Set(data.interestedVehicleIds || []));
  if (uniqueVehicleIds.length > 0) {
    const relPayload = uniqueVehicleIds.map((vehicleId) => ({
      gallery_id: galleryId,
      customer_id: row.id,
      vehicle_id: vehicleId
    }));
    const { error: relErr } = await client
      .from('customer_interested_vehicles')
      .insert(relPayload);

    if (relErr) {
      throw new Error(
        translateSupabaseError(relErr, 'İlgilenilen araçlar kaydedilemedi.')
      );
    }
  }

  return mapCustomerFromDb(row, uniqueVehicleIds);
}

export async function deleteCustomerRecord(galleryId: string, customerId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('customers')
    .delete()
    .eq('id', customerId)
    .eq('gallery_id', galleryId);

  if (error) {
    throw new Error(
      translateSupabaseError(error, 'Müşteri silinemedi (kayıtlı satış işlemi olabilir).')
    );
  }
}

/**
 * Güvenli satış oluşturma — `public.sales` doğrudan yazmaya kapalı olduğu için
 * YALNIZCA `complete_sale` SECURITY DEFINER RPC fonksiyonunu çağırır.
 */
export async function completeSaleRpc(params: CompleteSaleRpcParams): Promise<Sale> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('complete_sale', params);

  if (error || !data) {
    throw new Error(translateSupabaseError(error, 'Satış işlemi tamamlanamadı.'));
  }

  return mapSaleFromDb(data as DbSaleRow);
}

/**
 * Güvenli satış iptali (soft-cancel) — YALNIZCA `revert_sale` RPC fonksiyonunu çağırır.
 * Kayıt silinmez; `status = 'cancelled'` olarak tarihçede saklanır ve araç satışa döner.
 */
export async function revertSaleRpc(params: RevertSaleRpcParams): Promise<Sale> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('revert_sale', params);

  if (error || !data) {
    throw new Error(translateSupabaseError(error, 'Satış iptal edilemedi.'));
  }

  return mapSaleFromDb(data as DbSaleRow);
}

export async function saveExpenseRecord(
  galleryId: string,
  data: Omit<Expense, 'id' | 'tenantId'>,
  existingId?: string
): Promise<Expense> {
  const client = requireSupabase();
  const payload = {
    gallery_id: galleryId,
    vehicle_id: data.vehicleId || null,
    category: data.category,
    amount: Number(data.amount),
    expense_date: data.date,
    description: data.description.trim()
  };

  if (existingId) {
    const { data: updated, error } = await client
      .from('expenses')
      .update(payload)
      .eq('id', existingId)
      .eq('gallery_id', galleryId)
      .select()
      .single();

    if (error || !updated) {
      throw new Error(translateSupabaseError(error, 'Gider güncellenemedi.'));
    }
    return mapExpenseFromDb(updated as DbExpenseRow);
  }

  const { data: inserted, error } = await client
    .from('expenses')
    .insert(payload)
    .select()
    .single();

  if (error || !inserted) {
    throw new Error(translateSupabaseError(error, 'Gider eklenemedi.'));
  }
  return mapExpenseFromDb(inserted as DbExpenseRow);
}

export async function deleteExpenseRecord(galleryId: string, expenseId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('expenses')
    .delete()
    .eq('id', expenseId)
    .eq('gallery_id', galleryId);

  if (error) {
    throw new Error(translateSupabaseError(error, 'Gider silinemedi.'));
  }
}

/**
 * Yalnızca güvenli galeri/profil alanlarını günceller.
 * `galleries.plan`, `galleries.vehicle_limit`, `profiles.gallery_id` ve `profiles.role`
 * alanları istemciden asla gönderilmez ve veritabanı trigger'larıyla korunur.
 */
export async function updateGalleryAndProfileSettings(
  galleryId: string,
  userId: string,
  payload: {
    galleryName: string;
    phone: string;
    address: string;
    taxOffice: string;
    taxNumber: string;
    fullName: string;
  }
): Promise<void> {
  const client = requireSupabase();

  const [galleryRes, profileRes] = await Promise.all([
    client
      .from('galleries')
      .update({
        name: payload.galleryName.trim(),
        phone: payload.phone.trim() || null,
        address: payload.address.trim() || null,
        tax_office: payload.taxOffice.trim() || null,
        tax_number: payload.taxNumber.trim() || null
      })
      .eq('id', galleryId),
    client
      .from('profiles')
      .update({
        full_name: payload.fullName.trim()
      })
      .eq('id', userId)
      .eq('gallery_id', galleryId)
  ]);

  if (galleryRes.error) {
    throw new Error(translateSupabaseError(galleryRes.error, 'Galeri bilgileri güncellenemedi.'));
  }
  if (profileRes.error) {
    throw new Error(translateSupabaseError(profileRes.error, 'Profil bilgileri güncellenemedi.'));
  }
}
