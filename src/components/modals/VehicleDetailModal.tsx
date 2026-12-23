import React from 'react';
import { CheckCircle2, Pencil, Plus } from 'lucide-react';
import type { Vehicle } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatDate, formatNum, formatTRY } from '../../lib/format';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onEdit: (vehicle: Vehicle) => void;
  onSell: (vehicleId: string) => void;
  onAddExpense: (vehicleId: string) => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({
  vehicle,
  onClose,
  onEdit,
  onSell,
  onAddExpense
}) => {
  const { expenses, sales, customers, vehicleExpensesTotal } = useApp();

  if (!vehicle) return null;

  const vExpenses = expenses.filter((e) => e.vehicleId === vehicle.id);
  const expTotal = vehicleExpensesTotal(vehicle.id);
  const sale = sales.find((s) => s.vehicleId === vehicle.id);
  const buyer = sale ? customers.find((c) => c.id === sale.customerId) : null;

  const specs = [
    ['Model Yılı', vehicle.year],
    ['Kilometre', `${formatNum(vehicle.km)} km`],
    ['Yakıt', vehicle.fuel],
    ['Vites', vehicle.transmission],
    ['Motor', vehicle.engine || '-'],
    ['Renk', vehicle.color || '-'],
    ['Plaka', vehicle.plate],
    ['Şasi No', vehicle.vin || '-']
  ];

  return (
    <Modal
      open={Boolean(vehicle)}
      title={`${vehicle.brand} ${vehicle.model} ${vehicle.pkg || ''}`.trim()}
      sizeClass="max-w-3xl"
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <img
              src={vehicle.photo}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status={vehicle.status} />
                <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                  {vehicle.plate}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {vehicle.description || 'Açıklama eklenmemiş.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Alış Fiyatı</p>
                <p className="text-sm font-bold text-navy-900">{formatTRY(vehicle.purchasePrice)}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Toplam Gider</p>
                <p className="text-sm font-bold text-rose-600">{formatTRY(expTotal)}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                <p className="text-[11px] text-blue-700">Toplam Maliyet</p>
                <p className="text-sm font-bold text-navy-900">
                  {formatTRY(vehicle.purchasePrice + expTotal)}
                </p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                <p className="text-[11px] text-emerald-700">
                  {sale ? 'Gerçekleşen Satış' : 'Hedef Satış'}
                </p>
                <p className="text-sm font-bold text-emerald-800">
                  {formatTRY(sale ? sale.salePrice : vehicle.targetPrice)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          {specs.map(([label, val]) => (
            <div key={String(label)} className="border border-slate-200 rounded-xl p-2.5">
              <p className="text-[10px] text-slate-400">{label}</p>
              <p className="font-semibold text-navy-900 mt-0.5 truncate">{val}</p>
            </div>
          ))}
        </div>

        {sale && (
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-emerald-800">Satış Tamamlandı</p>
              <p className="text-xs text-emerald-700 mt-0.5">
                Alıcı: <strong>{buyer?.fullName || '-'}</strong> • Tarih:{' '}
                {formatDate(sale.saleDate)} • Ödeme: {sale.paymentMethod}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-emerald-700">Net Kâr</p>
              <p className="text-base font-bold text-emerald-800">{formatTRY(sale.netProfit)}</p>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-navy-900">
              Araca Ait Giderler ({vExpenses.length})
            </h4>
            <button
              type="button"
              onClick={() => {
                onClose();
                onAddExpense(vehicle.id);
              }}
              className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Gider Ekle
            </button>
          </div>
          {vExpenses.length === 0 ? (
            <p className="text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl p-3 text-center">
              Bu araç için kayıtlı gider bulunmuyor.
            </p>
          ) : (
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              {vExpenses.map((e) => (
                <div
                  key={e.id}
                  className="px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-navy-900">{e.category}</span>
                    <span className="text-slate-400 mx-1.5">•</span>
                    <span className="text-slate-600">{e.description}</span>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="font-semibold text-rose-600">{formatTRY(e.amount)}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(e.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(vehicle);
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" /> Düzenle
            </button>
            {vehicle.status !== 'Satıldı' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSell(vehicle.id);
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Satışı Gerçekleştir
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
          >
            Kapat
          </button>
        </div>
      </div>
    </Modal>
  );
};
