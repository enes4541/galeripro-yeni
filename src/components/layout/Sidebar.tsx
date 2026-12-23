import React from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  CarFront,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
  X
} from 'lucide-react';
import type { PageId } from '../../types';
import { useApp } from '../../context/AppContext';

interface SidebarProps {
  activePage: PageId;
  mobileOpen: boolean;
  onNavigate: (page: PageId) => void;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  mobileOpen,
  onNavigate,
  onCloseMobile
}) => {
  const { tenant, vehicles, customers, logout } = useApp();

  const navItems: {
    id: PageId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Ana Panel', icon: LayoutDashboard },
    { id: 'vehicles', label: 'Araç Yönetimi', icon: CarFront, badge: vehicles.length },
    { id: 'customers', label: 'Müşteriler', icon: Users, badge: customers.length },
    { id: 'sales', label: 'Alış ve Satış', icon: ArrowLeftRight },
    { id: 'expenses', label: 'Giderler', icon: Receipt },
    { id: 'reports', label: 'Raporlar', icon: BarChart3 },
    { id: 'settings', label: 'Galeri Ayarları', icon: Settings }
  ];

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 flex flex-col transform ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 transition-transform duration-200`}
      >
        <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-900 flex items-center justify-center">
              <CarFront className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold text-navy-900 leading-none block">
                GaleriPro
              </span>
              <p className="text-[11px] text-slate-500 truncate max-w-[140px]">
                {tenant?.name || '-'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Menüyü kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 font-medium hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`ml-auto text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      active ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>İzole Galeri Alanı</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Bu oturumda yalnızca kendi galerinize ait kayıtlar görüntülenir.
            </p>
            <button
              type="button"
              onClick={logout}
              className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-medium text-slate-600 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Çıkış Yap
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
