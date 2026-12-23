import React, { useEffect, useMemo, useState } from 'react';
import type { PaymentMethod } from '../../types';
import { PAYMENT_METHODS } from '../../lib/constants';
import { formatTRY, todayISO } from '../../lib/format';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../ui/Modal';

interface SaleFormModalProps {
  open: boolean;
  preVehicleId: string | null;
  onClose: () => void;
}

export const SaleFormModal: React.FC<SaleFormModalProps> = ({
  open,
  preVehicleId,
  onClose
}) => {
  const { vehicles, customers, vehicleExpensesTotal, createSale } = useApp();
  const { showToast } = useToast();

  const available = useMemo(
    () => vehicles.filter((v) => v.status !== 'Satıldı'),
    [vehicles]
  );

  const [vehicleId, setVehicleId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [saleDate, setSaleDate] = useState(todayISO());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Havale/EFT');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const defaultVehicle =
      (preVehicleId && available.find((v) => v.id === preVehicleId)) || available[0] || null;
    setVehicleId(defaultVehicle?.id || '');
    setSalePrice(defaultVehicle ? String(defaultVehicle.targetPrice) : '');
    setCustomerId(customers[0]?.id || '');
    setSaleDate(todayISO());
    setPaymentMethod('Havale/EFT');
    setNotes('');
    setError('');
  }, [open, preVehicleId, available, customers]);

  const selectedVehicle = available.find((v) => v.id === vehicleId) || null;
  const vExp = selectedVehicle ? vehicleExpensesTotal(selectedVehicle.id) : 0;
  const numericSale = Number(salePrice) || 0;
  const netProfit = selectedVehicle ? numericSale - selectedVehicle.purchasePrice - vExp : 0;

  const handleVehicleChange = (newId: string) => {
    setVehicleId(newId);
    const v = available.find((x) => x.id === newId);
    if (v) setSalePrice(String(v.targetPrice));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!vehicleId || !customerId) {
      setError('Araç ve müşteri seçimi zorunludur.');
      return;
    }
    if (numericSale <= 0) {
      setError('Geçerli bir satış fiyatı giriniz.');
      return;
    }
    setSaving(true);
    try {
      const res = await createSale({
        vehicleId,
        customerId,
        salePrice: numericSale,
        saleDate,
        paymentMethod,
        notes: notes.trim()
      });
      if (!res.ok) {
        setError(res.error || 'Satış işlemi tamamlanamadı.');
        return;
      }
      showToast('Satış kaydedildi ve araç "Satıldı" olarak güncellendi.');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} title="Yeni Satış İşlemi" sizeClass="max-w-xl" onClose={onClose}>
      {available.length === 0 ? (
        <div className="p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-navy-900">
            Satışta veya rezerve araç bulunmuyor.
          </p>
          <p className="text-xs text-slate-500">
            Satış kaydı oluşturmak için önce stoğa satışta olan bir araç ekleyin.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
          >
            Tamam
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Satılacak Araç *
            </label>
            <select
              required
              value={vehicleId}
              onChange={(e) => handleVehicleChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {available.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.model} ({v.plate}) — Maliyet:{' '}
                  {formatTRY(v.purchasePrice + vehicleExpensesTotal(v.id))}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Alıcı Müşteri *
            </label>
            {customers.length === 0 ? (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                Önce Müşteriler bölümünden alıcı müşteri ekleyin.
              </p>
            ) : (
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.phone})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Satış Fiyatı (TL) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Satış Tarihi *
              </label>
              <input
                type="date"
                required
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Ödeme Yöntemi
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Alış Fiyatı:</span>
              <span className="font-semibold text-navy-900">
                {formatTRY(selectedVehicle?.purchasePrice || 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Araç Giderleri:</span>
              <span className="font-semibold text-rose-600">{formatTRY(vExp)}</span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-slate-200">
              <span className="font-bold text-navy-900">Tahmini Net Kâr:</span>
              <span
                className={`font-bold text-sm ${
                  netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {formatTRY(netProfit)}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Satış Notu</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Noter devri, teslimat detayları..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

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
              disabled={customers.length === 0 || saving}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {saving ? 'Kaydediliyor...' : 'Satışı Tamamla'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
