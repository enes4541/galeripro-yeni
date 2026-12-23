import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppNotification,
  Customer,
  Expense,
  Sale,
  Session,
  Tenant,
  UserProfile,
  Vehicle
} from '../types';
import { isSupabaseConfigured, translateSupabaseError } from '../lib/supabase';
import {
  getActiveSession,
  signInWithEmail,
  signOutUser,
  signUpWithGallery,
  subscribeToAuthChanges
} from '../services/auth';
import {
  completeSaleRpc,
  deleteCustomerRecord,
  deleteExpenseRecord,
  deleteVehicleRecord,
  fetchWorkspaceData,
  markAllNotificationsAsRead,
  revertSaleRpc,
  saveCustomerRecord,
  saveExpenseRecord,
  saveVehicleRecord,
  updateGalleryAndProfileSettings
} from '../services/repository';

export interface RegisterPayload {
  galleryName: string;
  fullName: string;
  phone: string;
  email: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface AppContextValue {
  ready: boolean;
  loadingData: boolean;
  dataError: string | null;
  session: Session | null;
  tenant: Tenant | null;
  user: UserProfile | null;
  vehicles: Vehicle[];
  customers: Customer[];
  sales: Sale[];
  expenses: Expense[];
  notifications: AppNotification[];
  unreadCount: number;
  vehicleExpensesTotal: (vehicleId: string) => number;
  refreshWorkspace: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (payload: RegisterPayload) => Promise<AuthResult>;
  logout: () => Promise<void>;
  markAllNotificationsRead: () => Promise<AuthResult>;
  saveVehicle: (
    vehicle: Omit<Vehicle, 'id' | 'tenantId'>,
    existingId?: string,
    photoFile?: File | null
  ) => Promise<AuthResult>;
  deleteVehicle: (id: string) => Promise<AuthResult>;
  saveCustomer: (
    customer: Omit<Customer, 'id' | 'tenantId'>,
    existingId?: string
  ) => Promise<AuthResult>;
  deleteCustomer: (id: string) => Promise<AuthResult>;
  createSale: (payload: {
    vehicleId: string;
    customerId: string;
    salePrice: number;
    saleDate: string;
    paymentMethod: Sale['paymentMethod'];
    notes: string;
  }) => Promise<AuthResult>;
  revertSale: (saleId: string, reason?: string) => Promise<AuthResult>;
  saveExpense: (
    expense: Omit<Expense, 'id' | 'tenantId'>,
    existingId?: string
  ) => Promise<AuthResult>;
  deleteExpense: (id: string) => Promise<AuthResult>;
  updateSettings: (payload: {
    galleryName: string;
    phone: string;
    address: string;
    taxOffice: string;
    taxNumber: string;
    fullName: string;
  }) => Promise<AuthResult>;
  resetDemo: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [session, setSession] = useState<Session | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const activeUserIdRef = useRef<string | null>(null);
  const fetchTokenRef = useRef(0);

  const clearWorkspaceState = useCallback((preserveError = false) => {
    activeUserIdRef.current = null;
    fetchTokenRef.current += 1;
    setSession(null);
    setTenant(null);
    setUser(null);
    setVehicles([]);
    setCustomers([]);
    setSales([]);
    setExpenses([]);
    setNotifications([]);
    if (!preserveError) {
      setDataError(null);
    }
  }, []);

  const loadForUser = useCallback(
    async (userId: string) => {
      // Kullanıcı veya galeri değiştiyse önceki veriyi anında temizle (sızıntı/yanıp sönme engeli).
      if (activeUserIdRef.current && activeUserIdRef.current !== userId) {
        clearWorkspaceState();
      }
      activeUserIdRef.current = userId;
      const myToken = ++fetchTokenRef.current;

      setLoadingData(true);
      setDataError(null);
      try {
        const data = await fetchWorkspaceData(userId);
        // Eski / iptal edilmiş bir isteğin cevabı yeni oturumu ezmesin.
        if (fetchTokenRef.current !== myToken) return;
        setTenant(data.tenant);
        setUser(data.user);
        setSession({ userId: data.user.id, tenantId: data.tenant.id });
        setVehicles(data.vehicles);
        setCustomers(data.customers);
        setSales(data.sales);
        setExpenses(data.expenses);
        setNotifications(data.notifications);
      } catch (err) {
        if (fetchTokenRef.current !== myToken) return;
        clearWorkspaceState(true);
        setDataError(
          translateSupabaseError(err, 'Galeri verileri yüklenirken bir hata oluştu.')
        );
      } finally {
        if (fetchTokenRef.current === myToken) {
          setLoadingData(false);
        }
      }
    },
    [clearWorkspaceState]
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setReady(true);
      return;
    }

    let active = true;

    (async () => {
      try {
        const currentSession = await getActiveSession();
        if (!active) return;
        if (currentSession?.user?.id) {
          await loadForUser(currentSession.user.id);
        } else {
          clearWorkspaceState();
        }
      } catch (err) {
        if (!active) return;
        setDataError(translateSupabaseError(err, 'Oturum kontrol edilemedi.'));
        clearWorkspaceState();
      } finally {
        if (active) setReady(true);
      }
    })();

    const unsubscribe = subscribeToAuthChanges((nextSession) => {
      if (!active) return;
      if (nextSession?.user?.id) {
        void loadForUser(nextSession.user.id);
      } else {
        clearWorkspaceState();
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [clearWorkspaceState, loadForUser]);

  const refreshWorkspace = useCallback(async () => {
    if (!session?.userId) return;
    await loadForUser(session.userId);
  }, [loadForUser, session?.userId]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const vehicleExpensesTotal = useCallback(
    (vehicleId: string) =>
      expenses
        .filter((e) => e.vehicleId === vehicleId)
        .reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [expenses]
  );

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const res = await signInWithEmail(email, password);
      if (!res.ok) return { ok: false, error: res.error };
      if (res.session?.user?.id) {
        await loadForUser(res.session.user.id);
      }
      return { ok: true };
    },
    [loadForUser]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthResult> => {
      const res = await signUpWithGallery(payload);
      if (!res.ok) return { ok: false, error: res.error };
      if (res.session?.user?.id) {
        await loadForUser(res.session.user.id);
      }
      return {
        ok: true,
        needsEmailConfirmation: res.needsEmailConfirmation
      };
    },
    [loadForUser]
  );

  const logout = useCallback(async () => {
    try {
      await signOutUser();
    } finally {
      clearWorkspaceState();
    }
  }, [clearWorkspaceState]);

  const tenantId = session?.tenantId ?? null;

  const markAllNotificationsRead = useCallback(async (): Promise<AuthResult> => {
    if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
    try {
      await markAllNotificationsAsRead(tenantId);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: translateSupabaseError(err, 'Bildirimler güncellenemedi.') };
    }
  }, [tenantId]);

  const saveVehicle = useCallback(
    async (
      data: Omit<Vehicle, 'id' | 'tenantId'>,
      existingId?: string,
      photoFile?: File | null
    ): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        const previousPhotoPath = existingId
          ? vehicles.find((v) => v.id === existingId)?.photoPath
          : undefined;
        await saveVehicleRecord(tenantId, data, {
          existingId,
          photoFile,
          previousPhotoPath
        });
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Araç kaydedilemedi.') };
      }
    },
    [refreshWorkspace, tenantId, vehicles]
  );

  const deleteVehicle = useCallback(
    async (id: string): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        const target = vehicles.find((v) => v.id === id);
        await deleteVehicleRecord(tenantId, id, target?.photoPath);
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Araç silinemedi.') };
      }
    },
    [refreshWorkspace, tenantId, vehicles]
  );

  const saveCustomer = useCallback(
    async (
      data: Omit<Customer, 'id' | 'tenantId'>,
      existingId?: string
    ): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        await saveCustomerRecord(tenantId, data, existingId);
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Müşteri kaydedilemedi.') };
      }
    },
    [refreshWorkspace, tenantId]
  );

  const deleteCustomer = useCallback(
    async (id: string): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        await deleteCustomerRecord(tenantId, id);
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Müşteri silinemedi.') };
      }
    },
    [refreshWorkspace, tenantId]
  );

  const createSale = useCallback(
    async (payload: {
      vehicleId: string;
      customerId: string;
      salePrice: number;
      saleDate: string;
      paymentMethod: Sale['paymentMethod'];
      notes: string;
    }): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        await completeSaleRpc({
          p_vehicle_id: payload.vehicleId,
          p_customer_id: payload.customerId,
          p_sale_price: payload.salePrice,
          p_sale_date: payload.saleDate,
          p_payment_method: payload.paymentMethod,
          p_notes: payload.notes
        });
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Satış işlemi tamamlanamadı.') };
      }
    },
    [refreshWorkspace, tenantId]
  );

  const revertSale = useCallback(
    async (saleId: string, reason?: string): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        await revertSaleRpc({
          p_sale_id: saleId,
          p_reason: reason?.trim() || 'Kullanıcı tarafından iptal edildi.'
        });
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Satış iptal edilemedi.') };
      }
    },
    [refreshWorkspace, tenantId]
  );

  const saveExpense = useCallback(
    async (
      data: Omit<Expense, 'id' | 'tenantId'>,
      existingId?: string
    ): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        await saveExpenseRecord(tenantId, data, existingId);
        // Sunucu tarafı trigger (sync_sale_profit_on_expense_change) aktif satış kârını güncellediğinden verileri yeniliyoruz.
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Gider kaydedilemedi.') };
      }
    },
    [refreshWorkspace, tenantId]
  );

  const deleteExpense = useCallback(
    async (id: string): Promise<AuthResult> => {
      if (!tenantId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        await deleteExpenseRecord(tenantId, id);
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Gider silinemedi.') };
      }
    },
    [refreshWorkspace, tenantId]
  );

  const updateSettings = useCallback(
    async (payload: {
      galleryName: string;
      phone: string;
      address: string;
      taxOffice: string;
      taxNumber: string;
      fullName: string;
    }): Promise<AuthResult> => {
      if (!tenantId || !session?.userId) return { ok: false, error: 'Oturum bulunamadı.' };
      try {
        await updateGalleryAndProfileSettings(tenantId, session.userId, payload);
        await refreshWorkspace();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: translateSupabaseError(err, 'Ayarlar güncellenemedi.') };
      }
    },
    [refreshWorkspace, session?.userId, tenantId]
  );

  const resetDemo = useCallback(async () => {
    // Supabase modunda bulut veritabanı istemciden sıfırlanamaz; yalnızca oturum kapatılır.
    await logout();
  }, [logout]);

  const value: AppContextValue = {
    ready,
    loadingData,
    dataError,
    session,
    tenant,
    user,
    vehicles,
    customers,
    sales,
    expenses,
    notifications,
    unreadCount,
    vehicleExpensesTotal,
    refreshWorkspace,
    login,
    register,
    logout,
    markAllNotificationsRead,
    saveVehicle,
    deleteVehicle,
    saveCustomer,
    deleteCustomer,
    createSale,
    revertSale,
    saveExpense,
    deleteExpense,
    updateSettings,
    resetDemo
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
