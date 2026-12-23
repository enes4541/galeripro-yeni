import React, { useMemo, useState } from 'react';
import { CheckCircle2, Undo2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatTRY } from '../lib/format';
import { StatusBadge } from '../components/ui/StatusBadge';

interface SalesPageProps {
  onNewSale: () => void;
}

export const SalesPage: React.FC<SalesPageProps> = ({ onNewSale }) => {
  const { sales, vehicles, customers, vehicleExpensesTotal, revertSale } = useApp();
  const { openConfirm } = useConfirm();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'sales' | 'purchases'>('sales');

  const sortedSales = useMemo(
    () => [...sales].sort((a, b) => (b.saleDate || '').localeCompare(a.saleDate || '')),
    [sales]
  );

  const sortedPurchases = useMemo(
    () => [...vehicles].sort((a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || '')),
    [vehicles]
  );

  const totalRev = sales.reduce((a, s) => a + s.salePrice, 0);
  const totalProfit = sales.reduce((a, s) => a + s.netProfit, 0);

  const handleRevert = (saleId: string) => {
    openConfirm(
      'Satışı İptal Et',
      'Bu satış kaydı iptal edildi olarak işaretlenecek (geçmiş korunur) ve ilgili araç otomatik olarak tekrar "Satışta" durumuna alınacaktır. Onaylıyor musunuz?',
      async () => {
        const res = await revertSale(saleId);
        if (!res.ok) {
          showToast(res.error || 'Satış iptal edilemedi.', 'error');
          return;
        }
        showToast('Satış iptal edildi ve araç tekrar satışa açıldı.', 'info');
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Toplam Satış Adedi</p>
          <p className="text-xl font-bold text-navy-900 mt-1">{sales.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Toplam Satış Cirosu</p>
          <p className="text-xl font-bold text-blue-700 mt-1">{formatTRY(totalRev)}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs text-emerald-700">Toplam Net Kâr</p>
          <p className="text-xl font-bold text-emerald-800 mt-1">{formatTRY(totalProfit)}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-slate-100 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setTab('sales')}
            className={`px-4 py-1.5 rounded-lg text-xs ${
              tab === 'sales'
                ? 'font-semibold bg-white text-navy-900 shadow-sm'
                : 'font-medium text-slate-500'
            }`}
          >
            Satış Geçmişi ({sales.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('purchases')}
            className={`px-4 py-1.5 rounded-lg text-xs ${
              tab === 'purchases'
                ? 'font-semibold bg-white text-navy-900 shadow-sm'
                : 'font-medium text-slate-500'
            }`}
          >
            Alış Kayıtları ({vehicles.length})
          </button>
        </div>
        <button
          type="button"
          onClick={onNewSale}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> Yeni Satış Yap
        </button>
      </div>

      {tab === 'sales' ? (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[780px]">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Tarih</th>
                <th className="px-4 py-3 font-semibold">Araç</th>
                <th className="px-4 py-3 font-semibold">Alıcı Müşteri</th>
                <th className="px-4 py-3 font-semibold">Alış + Gider</th>
                <th className="px-4 py-3 font-semibold">Satış Fiyatı</th>
                <th className="px-4 py-3 font-semibold">Net Kâr</th>
                <th className="px-4 py-3 font-semibold">Ödeme</th>
                <th className="px-4 py-3 font-semibold text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    Henüz satış işlemi gerçekleştirilmemiş.
                  </td>
                </tr>
              ) : (
                sortedSales.map((s) => {
                  const v = vehicles.find((x) => x.id === s.vehicleId);
                  const c = customers.find((x) => x.id === s.customerId);
                  return (
                    <tr key={s.id} className="table-row-hover">
                      <td className="px-4 py-3 text-slate-600">{formatDate(s.saleDate)}</td>
                      <td className="px-4 py-3 font-semibold text-navy-900">
                        {v ? `${v.brand} ${v.model} (${v.plate})` : 'Araç Silinmiş'}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{c ? c.fullName : '-'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatTRY(s.purchasePrice + s.totalExpenses)}
                      </td>
                      <td className="px-4 py-3 font-bold text-navy-900">
                        {formatTRY(s.salePrice)}
                      </td>
                      <td
                        className={`px-4 py-3 font-bold ${
                          s.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {formatTRY(s.netProfit)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{s.paymentMethod}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRevert(s.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-[11px] font-medium inline-flex items-center gap-1"
                          title="Satışı İptal Et"
                        >
                          <Undo2 className="w-3 h-3" /> İptal
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[700px]">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Alış Tarihi</th>
                <th className="px-4 py-3 font-semibold">Araç</th>
                <th className="px-4 py-3 font-semibold">Plaka</th>
                <th className="px-4 py-3 font-semibold">Alış Fiyatı</th>
                <th className="px-4 py-3 font-semibold">Araç Gideri</th>
                <th className="px-4 py-3 font-semibold">Toplam Maliyet</th>
                <th className="px-4 py-3 font-semibold">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedPurchases.map((v) => {
                const exp = vehicleExpensesTotal(v.id);
                return (
                  <tr key={v.id} className="table-row-hover">
                    <td className="px-4 py-3 text-slate-600">{formatDate(v.purchaseDate)}</td>
                    <td className="px-4 py-3 font-semibold text-navy-900">
                      {v.brand} {v.model} {v.pkg || ''}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">{v.plate}</td>
                    <td className="px-4 py-3 text-slate-700">{formatTRY(v.purchasePrice)}</td>
                    <td className="px-4 py-3 text-rose-600">{formatTRY(exp)}</td>
                    <td className="px-4 py-3 font-bold text-navy-900">
                      {formatTRY(v.purchasePrice + exp)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={v.status} />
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
