import React, { useEffect, useState } from 'react';
import type { Expense, ExpenseCategory } from '../../types';
import { EXPENSE_CATEGORIES } from '../../lib/constants';
import { todayISO } from '../../lib/format';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../ui/Modal';

interface ExpenseFormModalProps {
  open: boolean;
  editingExpense: Expense | null;
  preVehicleId: string | null;
  onClose: () => void;
}

export const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({
  open,
  editingExpense,
  preVehicleId,
  onClose
}) => {
  const { vehicles, saveExpense } = useApp();
  const { showToast } = useToast();

  const [category, setCategory] = useState<ExpenseCategory>('Araç Bakım');
  const [amount, setAmount] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingExpense) {
      setCategory(editingExpense.category);
      setAmount(String(editingExpense.amount));
      setVehicleId(editingExpense.vehicleId || '');
      setDate(editingExpense.date || todayISO());
      setDescription(editingExpense.description || '');
    } else {
      setCategory('Araç Bakım');
      setAmount('');
      setVehicleId(preVehicleId || '');
      setDate(todayISO());
      setDescription('');
    }
  }, [open, editingExpense, preVehicleId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) return;

    setSaving(true);
    try {
      const res = await saveExpense(
        {
          category,
          amount: numericAmount,
          vehicleId: vehicleId || null,
          date,
          description: description.trim()
        },
        editingExpense?.id
      );
      if (!res.ok) {
        showToast(res.error || 'Gider kaydedilemedi.', 'error');
        return;
      }
      showToast(editingExpense ? 'Gider güncellendi.' : 'Gider kaydedildi.');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={editingExpense ? 'Gideri Düzenle' : 'Yeni Gider Ekle'}
      sizeClass="max-w-lg"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Kategori *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Tutar (TL) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">İlgili Araç</label>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="">Genel Galeri Gideri</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.model} ({v.plate})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Tarih *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Açıklama *</label>
          <input
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Örn: Periyodik bakım ve fren balatası"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
          >
            Vazgeç
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-xs font-semibold"
          >
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
