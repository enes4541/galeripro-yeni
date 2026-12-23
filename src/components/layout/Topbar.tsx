import React, { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Plus } from 'lucide-react';
import type { PageId } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatDate, getInitials } from '../../lib/format';

const PAGE_META: Record<PageId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Ana Panel',
    subtitle: 'Galeri performans özeti ve güncel hareketler'
  },
  vehicles: {
    title: 'Araç Yönetimi',
    subtitle: 'Stoktaki, rezerve ve satılan tüm araçlarınız'
  },
  customers: {
    title: 'Müşteri Yönetimi',
    subtitle: 'Alıcı profilleri, ilgilenilen araçlar ve işlem geçmişi'
  },
  sales: {
    title: 'Alış ve Satış Yönetimi',
    subtitle: 'Gerçekleşen satışlar, kâr hesapları ve alış geçmişi'
  },
  expenses: {
    title: 'Gider Yönetimi',
    subtitle: 'Araç bazlı ve genel galeri gider kayıtları'
  },
  reports: {
    title: 'Raporlar ve Analiz',
    subtitle: 'Günlük, aylık, yıllık satış ve kârlılık raporları'
  },
  settings: {
    title: 'Galeri Ayarları',
    subtitle: 'Firma profili, abonelik ve veri izolasyonu ayarları'
  }
};

interface TopbarProps {
  activePage: PageId;
  onOpenMobile: () => void;
  onQuickAddVehicle: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  activePage,
  onOpenMobile,
  onQuickAddVehicle
}) => {
  const { user, notifications, unreadCount, markAllNotificationsRead } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const meta = PAGE_META[activePage];

  return (
    <header className="no-print sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          aria-label="Menüyü aç"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-navy-900 truncate">{meta.title}</h1>
          <p className="hidden sm:block text-xs text-slate-500 truncate">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onQuickAddVehicle}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Yeni Araç
        </button>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            aria-label="Bildirimler"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden fade-in">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-navy-900">Bildirimler</span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Tümünü okundu say
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">Bildirim bulunmuyor.</p>
                ) : (
                  notifications.slice(0, 10).map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 ${n.read ? 'bg-white' : 'bg-blue-50/40'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-navy-900">{n.title}</span>
                        <span className="text-[10px] text-slate-400">{formatDate(n.date)}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-slate-200">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center text-xs font-bold">
            {getInitials(user?.fullName)}
          </div>
          <div className="hidden md:block leading-tight">
            <p className="text-xs font-semibold text-navy-900">{user?.fullName || '-'}</p>
            <p className="text-[11px] text-slate-500">{user?.role || 'Galeri Yöneticisi'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
