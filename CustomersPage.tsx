import React, { useMemo, useState } from 'react';
import { MapPin, Pencil, Phone, Plus, Search, Trash2, Users } from 'lucide-react';
import type { Customer } from '../types';
import { getInitials } from '../lib/format';
import { useApp } from '../context/AppContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';

interface CustomersPageProps {
  onAddCustomer: () => void;
  onEditCustomer: (customer: Customer) => void;
  onViewCustomer: (customer: Customer) => void;
}

export const CustomersPage: React.FC<CustomersPageProps> = ({
  onAddCustomer,
  onEditCustomer,
  onViewCustomer
}) => {
  const { customers, sales, deleteCustomer } = useApp();
  const { openConfirm } = useConfirm();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.fullName} ${c.phone} ${c.email || ''}`.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const handleDelete = (c: Customer) => {
    openConfirm(
      'Müşteriyi Sil',
      `${c.fullName} kaydını silmek istediğinize emin misiniz?`,
      async () => {
        const res = await deleteCustomer(c.id);
        if (!res.ok) {
          showToast(res.error || 'Müşteri silinemedi.', 'error');
          return;
        }
        showToast('Müşteri kaydı silindi.', 'info');
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ad soyad, telefon veya e-posta ara..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
          />
        </div>
        <button
          type="button"
          onClick={onAddCustomer}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
        >
          <Plus className="w-3.5 h-3.5" /> Müşteri Ekle
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-navy-900">Müşteri kaydı bulunamadı</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const boughtCount = sales.filter((s) => s.customerId === c.id).length;
            const interestedCount = (c.interestedVehicleIds || []).length;
            return (
              <div
                key={c.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-blue-200 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(c.fullName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-navy-900 truncate">{c.fullName}</h3>
                        <p className="text-xs text-slate-500 truncate">
                          {c.email || 'E-posta eklenmemiş'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3.5 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {c.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{c.address || '-'}</span>
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                      {boughtCount} Alım
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-100">
                      {interestedCount} İlgilendiği Araç
                    </span>
                  </div>
                  {c.notes && (
                    <p className="mt-2.5 text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-xl p-2.5 line-clamp-2">
                      {c.notes}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewCustomer(c)}
                    className="flex-1 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    Geçmiş & Detay
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCustomer(c)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                    title="Düzenle"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-500"
                    title="Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
