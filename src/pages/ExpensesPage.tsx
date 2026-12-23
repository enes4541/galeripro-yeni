import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Expense } from '../types';
import { EXPENSE_CATEGORIES } from '../lib/constants';
import { formatDate, formatTRY } from '../lib/format';
import { useApp } from '../context/AppContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';

interface ExpensesPageProps {
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
}

export const ExpensesPage: React.FC<ExpensesPageProps> = ({
  onAddExpense,
  onEditExpense
}) => {
  const { expenses, vehicles, deleteExpense } = useApp();
  const { openConfirm } = useConfirm();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState('Tümü');
  const [vehicleFilter, setVehicleFilter] = useState('Tümü');

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => {
        if (categoryFilter !== 'Tümü' && e.category !== categoryFilter) return false;
        if (vehicleFilter === 'GENEL' && e.vehicleId !== null) return false;
        if (vehicleFilter !== 'Tümü' && vehicleFilter !== 'GENEL' && e.vehicleId !== vehicleFilter)
          return false;
        return true;
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [expenses, categoryFilter, vehicleFilter]);

  const totalSum = filtered.reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const vehSum = expenses.filter((e) => e.vehicleId).reduce((a, e) => a + e.amount, 0);
  const genSum = expenses.filter((e) => !e.vehicleId).reduce((a, e) => a + e.amount, 0);

  const handleDelete = (e: Expense) => {
    openConfirm('Gideri Sil', 'Bu gider kaydını silmek istediğinize emin misiniz?', async () => {
      const res = await deleteExpense(e.id);
      if (!res.ok) {
        showToast(res.error || 'Gider silinemedi.', 'error');
        return;
      }
      showToast('Gider kaydı silindi.', 'info');
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Araç Bazlı Giderler</p>
          <p className="text-xl font-bold text-rose-600 mt-1">{formatTRY(vehSum)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Genel Galeri Giderleri</p>
          <p className="text-xl font-bold text-navy-900 mt-1">{formatTRY(genSum)}</p>
        </div>
        <div className="bg-navy-900 text-white rounded-2xl p-4">
          <p className="text-xs text-blue-200">Filtrelenen Toplam</p>
          <p className="text-xl font-bold mt-1">{formatTRY(totalSum)}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="Tümü">Tüm Kategoriler</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="Tümü">Tüm Kayıtlar (Araç + Genel)</option>
            <option value="GENEL">Sadece Genel Galeri Giderleri</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.brand} {v.model} ({v.plate})
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onAddExpense}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
        >
          <Plus className="w-3.5 h-3.5" /> Gider Ekle
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[700px]">
          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-[11px] border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 font-semibold">Tarih</th>
              <th className="px-4 py-3 font-semibold">Kategori</th>
              <th className="px-4 py-3 font-semibold">İlgili Araç</th>
              <th className="px-4 py-3 font-semibold">Açıklama</th>
              <th className="px-4 py-3 font-semibold text-right">Tutar</th>
              <th className="px-4 py-3 font-semibold text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  Seçili filtrelerde gider kaydı bulunmuyor.
                </td>
              </tr>
            ) : (
              filtered.map((e) => {
                const v = e.vehicleId ? vehicles.find((x) => x.id === e.vehicleId) : null;
                return (
                  <tr key={e.id} className="table-row-hover">
                    <td className="px-4 py-3 text-slate-600">{formatDate(e.date)}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                        {e.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {v ? (
                        `${v.brand} ${v.model} (${v.plate})`
                      ) : (
                        <span className="text-slate-400">Genel Galeri Gideri</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{e.description}</td>
                    <td className="px-4 py-3 font-bold text-rose-600 text-right">
                      {formatTRY(e.amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditExpense(e)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                          title="Düzenle"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(e)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                          title="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
