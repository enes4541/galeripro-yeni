import React, { useMemo, useState } from 'react';
import {
  CarFront,
  CheckCircle2,
  Eye,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2
} from 'lucide-react';
import type { Vehicle } from '../types';
import { FUEL_TYPES, VEHICLE_STATUSES } from '../lib/constants';
import { formatNum, formatTRY } from '../lib/format';
import { useApp } from '../context/AppContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/ui/StatusBadge';

interface VehiclesPageProps {
  onAddVehicle: () => void;
  onEditVehicle: (vehicle: Vehicle) => void;
  onViewVehicle: (vehicle: Vehicle) => void;
  onSellVehicle: (vehicleId: string) => void;
}

export const VehiclesPage: React.FC<VehiclesPageProps> = ({
  onAddVehicle,
  onEditVehicle,
  onViewVehicle,
  onSellVehicle
}) => {
  const { vehicles, vehicleExpensesTotal, deleteVehicle } = useApp();
  const { openConfirm } = useConfirm();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tümü');
  const [fuelFilter, setFuelFilter] = useState('Tümü');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (statusFilter !== 'Tümü' && v.status !== statusFilter) return false;
      if (fuelFilter !== 'Tümü' && v.fuel !== fuelFilter) return false;
      if (q) {
        const hay = `${v.brand} ${v.model} ${v.pkg || ''} ${v.plate} ${v.vin || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vehicles, search, statusFilter, fuelFilter]);

  const handleDelete = (v: Vehicle) => {
    openConfirm(
      'Aracı Sil',
      `${v.brand} ${v.model} (${v.plate}) kaydını ve bu araca bağlı gider/satış kayıtlarını silmek istediğinize emin misiniz?`,
      async () => {
        const res = await deleteVehicle(v.id);
        if (!res.ok) {
          showToast(res.error || 'Araç silinemedi.', 'error');
          return;
        }
        showToast('Araç kaydı silindi.', 'info');
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Marka, model, plaka veya şasi ara..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="Tümü">Tüm Durumlar</option>
            {VEHICLE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="Tümü">Tüm Yakıtlar</option>
            {FUEL_TYPES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'grid' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500'
              }`}
              title="Kart Görünümü"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'table' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500'
              }`}
              title="Tablo Görünümü"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={onAddVehicle}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" /> Araç Ekle
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <CarFront className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-navy-900">Arama kriterine uygun araç bulunamadı</p>
          <p className="text-xs text-slate-500 mt-1">
            Filtreleri temizleyebilir veya yeni bir araç ekleyebilirsiniz.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((v) => {
            const exp = vehicleExpensesTotal(v.id);
            const estProfit = v.targetPrice - v.purchasePrice - exp;
            return (
              <div
                key={v.id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col hover:border-blue-200 transition"
              >
                <div
                  className="relative aspect-[4/3] bg-slate-100 cursor-pointer"
                  onClick={() => onViewVehicle(v)}
                >
                  <img
                    src={v.photo}
                    alt={`${v.brand} ${v.model}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <StatusBadge status={v.status} />
                  </div>
                  <div className="absolute bottom-3 right-3 bg-navy-900/85 text-white text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg">
                    {v.plate}
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        className="text-sm font-bold text-navy-900 cursor-pointer hover:text-blue-700"
                        onClick={() => onViewVehicle(v)}
                      >
                        {v.brand} {v.model}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {v.pkg || '-'} • {v.year}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-blue-700 shrink-0">
                      {formatTRY(v.targetPrice)}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 my-3.5 text-[11px] text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-2.5">
                    <div>
                      <span className="text-slate-400 block">KM</span>
                      {formatNum(v.km)}
                    </div>
                    <div>
                      <span className="text-slate-400 block">Yakıt</span>
                      {v.fuel}
                    </div>
                    <div>
                      <span className="text-slate-400 block">Vites</span>
                      {v.transmission}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-3">
                    <span>Alış: {formatTRY(v.purchasePrice)}</span>
                    <span
                      className={`font-semibold ${
                        estProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      Tah. Kâr: {formatTRY(estProfit)}
                    </span>
                  </div>
                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewVehicle(v)}
                      className="flex-1 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Detay
                    </button>
                    {v.status !== 'Satıldı' && (
                      <button
                        type="button"
                        onClick={() => onSellVehicle(v.id)}
                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Sat
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditVehicle(v)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                      title="Düzenle"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(v)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-500"
                      title="Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[820px]">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Araç</th>
                <th className="px-4 py-3 font-semibold">Plaka</th>
                <th className="px-4 py-3 font-semibold">Yıl / KM</th>
                <th className="px-4 py-3 font-semibold">Yakıt / Vites</th>
                <th className="px-4 py-3 font-semibold">Alış + Gider</th>
                <th className="px-4 py-3 font-semibold">Satış Fiyatı</th>
                <th className="px-4 py-3 font-semibold">Durum</th>
                <th className="px-4 py-3 font-semibold text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((v) => {
                const exp = vehicleExpensesTotal(v.id);
                return (
                  <tr key={v.id} className="table-row-hover">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={v.photo}
                          alt={`${v.brand} ${v.model}`}
                          className="w-12 h-9 rounded-lg object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-semibold text-navy-900">
                            {v.brand} {v.model}
                          </p>
                          <p className="text-[11px] text-slate-500">{v.pkg || '-'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-700">{v.plate}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {v.year} / {formatNum(v.km)} km
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {v.fuel} / {v.transmission}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatTRY(v.purchasePrice + exp)}
                    </td>
                    <td className="px-4 py-3 font-bold text-blue-700">
                      {formatTRY(v.targetPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewVehicle(v)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                          title="Detay"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {v.status !== 'Satıldı' && (
                          <button
                            type="button"
                            onClick={() => onSellVehicle(v.id)}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"
                            title="Satış Yap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditVehicle(v)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                          title="Düzenle"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(v)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                          title="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
