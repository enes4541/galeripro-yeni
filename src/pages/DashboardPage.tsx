import React, { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';
import {
  BadgeCheck,
  Calendar,
  CarFront,
  CheckCircle2,
  Coins,
  Tag,
  TrendingUp,
  Wallet
} from 'lucide-react';
import type { PageId } from '../types';
import { useApp } from '../context/AppContext';
import { formatDate, formatNum, formatTRY, todayISO } from '../lib/format';
import { StatusBadge } from '../components/ui/StatusBadge';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  onOpenVehicleDetail: (vehicleId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onOpenVehicleDetail
}) => {
  const { vehicles, sales, expenses, customers } = useApp();
  const monthlyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const statusCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const metrics = useMemo(() => {
    const totalVehicles = vehicles.length;
    const forSale = vehicles.filter((v) => v.status === 'Satışta').length;
    const reserved = vehicles.filter((v) => v.status === 'Rezerve').length;
    const soldCount = vehicles.filter((v) => v.status === 'Satıldı').length;

    const totalPurchase = vehicles.reduce((a, v) => a + (Number(v.purchasePrice) || 0), 0);
    const totalSalesAmt = sales.reduce((a, s) => a + (Number(s.salePrice) || 0), 0);
    const totalProfit = sales.reduce((a, s) => a + (Number(s.netProfit) || 0), 0);
    const totalExpensesAmt = expenses.reduce((a, e) => a + (Number(e.amount) || 0), 0);

    const nowYm = todayISO().slice(0, 7);
    const thisMonthSales = sales.filter((s) => (s.saleDate || '').startsWith(nowYm));
    const thisMonthAmt = thisMonthSales.reduce((a, s) => a + (Number(s.salePrice) || 0), 0);

    return {
      totalVehicles,
      forSale,
      reserved,
      soldCount,
      totalPurchase,
      totalSalesAmt,
      totalProfit,
      totalExpensesAmt,
      thisMonthCount: thisMonthSales.length,
      thisMonthAmt
    };
  }, [vehicles, sales, expenses]);

  const recentVehicles = useMemo(
    () =>
      [...vehicles]
        .sort((a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || ''))
        .slice(0, 5),
    [vehicles]
  );

  const recentSales = useMemo(
    () =>
      [...sales]
        .sort((a, b) => (b.saleDate || '').localeCompare(a.saleDate || ''))
        .slice(0, 5),
    [sales]
  );

  useEffect(() => {
    if (!monthlyCanvasRef.current || !statusCanvasRef.current) return;

    const months: string[] = [];
    const salesByMonth: Record<string, number> = {};
    const profitByMonth: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push(key);
      salesByMonth[key] = 0;
      profitByMonth[key] = 0;
    }
    sales.forEach((s) => {
      const k = (s.saleDate || '').slice(0, 7);
      if (Object.prototype.hasOwnProperty.call(salesByMonth, k)) {
        salesByMonth[k] += Number(s.salePrice) || 0;
        profitByMonth[k] += Number(s.netProfit) || 0;
      }
    });

    const monthLabels = months.map((k) => {
      const [y, m] = k.split('-');
      const names = [
        'Oca',
        'Şub',
        'Mar',
        'Nis',
        'May',
        'Haz',
        'Tem',
        'Ağu',
        'Eyl',
        'Eki',
        'Kas',
        'Ara'
      ];
      return `${names[Number(m) - 1]} ${y.slice(2)}`;
    });

    const monthlyChart = new Chart(monthlyCanvasRef.current, {
      type: 'bar',
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: 'Satış Cirosu (TL)',
            data: months.map((k) => salesByMonth[k]),
            backgroundColor: '#1e3a8a',
            borderRadius: 6,
            barPercentage: 0.55
          },
          {
            label: 'Net Kâr (TL)',
            data: months.map((k) => profitByMonth[k]),
            type: 'line',
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.12)',
            borderWidth: 2.5,
            tension: 0.35,
            fill: true,
            pointRadius: 4,
            pointBackgroundColor: '#059669'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${formatTRY(Number(ctx.raw))}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: {
              font: { size: 10 },
              callback: (v) =>
                Number(v) >= 1000000
                  ? `${(Number(v) / 1000000).toFixed(1)}M`
                  : `${Math.round(Number(v) / 1000)}K`
            }
          },
          x: { grid: { display: false }, ticks: { font: { size: 11 } } }
        }
      }
    });

    const statusChart = new Chart(statusCanvasRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Satışta', 'Rezerve', 'Satıldı'],
        datasets: [
          {
            data: [metrics.forSale, metrics.reserved, metrics.soldCount],
            backgroundColor: ['#059669', '#d97706', '#64748b'],
            borderWidth: 0,
            hoverOffset: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: { legend: { display: false } }
      }
    });

    return () => {
      monthlyChart.destroy();
      statusChart.destroy();
    };
  }, [sales, metrics.forSale, metrics.reserved, metrics.soldCount]);

  return (
    <div className="space-y-6">
      {/* Üst KPI Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Toplam Araç
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <CarFront className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-navy-900">{metrics.totalVehicles}</p>
          <p className="mt-1 text-xs text-slate-500">
            <span className="text-emerald-600 font-semibold">{metrics.forSale} satışta</span> •{' '}
            <span className="text-amber-600 font-semibold">{metrics.reserved} rezerve</span> •{' '}
            {metrics.soldCount} satıldı
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Satışta Olan
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-navy-900">{metrics.forSale}</p>
          <p className="mt-1 text-xs text-slate-500">Aktif ilanda bekleyen araç sayısı</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Satılan Araçlar
            </span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-navy-900">{metrics.soldCount}</p>
          <p className="mt-1 text-xs text-slate-500">
            Bu ay: <span className="font-semibold text-navy-900">{metrics.thisMonthCount} araç</span>{' '}
            satıldı
          </p>
        </div>

        <div className="bg-navy-900 border border-navy-900 rounded-2xl p-5 shadow-sm text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-200 uppercase tracking-wide">
              Gerçekleşen Net Kâr
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/10 text-emerald-300 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold">{formatTRY(metrics.totalProfit)}</p>
          <p className="mt-1 text-xs text-slate-300">
            Giderler ({formatTRY(metrics.totalExpensesAmt)}) düşülmüştür
          </p>
        </div>
      </div>

      {/* Finansal Özet Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">Toplam Alış Maliyeti</p>
            <p className="text-lg font-bold text-navy-900 truncate">
              {formatTRY(metrics.totalPurchase)}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <BadgeCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">Toplam Satış Tutarı</p>
            <p className="text-lg font-bold text-navy-900 truncate">
              {formatTRY(metrics.totalSalesAmt)}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">Bu Ayki Satış Tutarı</p>
            <p className="text-lg font-bold text-navy-900 truncate">
              {formatTRY(metrics.thisMonthAmt)}
            </p>
          </div>
        </div>
      </div>

      {/* Grafikler */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-navy-900">Aylık Satış ve Kâr Grafiği</h2>
              <p className="text-xs text-slate-500">Son 6 ayın ciro ve net kâr performansı</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Detaylı Raporlar →
            </button>
          </div>
          <div className="h-64 relative">
            <canvas ref={monthlyCanvasRef} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-navy-900">Stok Durum Dağılımı</h2>
            <p className="text-xs text-slate-500">Araçların güncel satış statüleri</p>
          </div>
          <div className="h-48 relative flex-1 flex items-center justify-center">
            <canvas ref={statusCanvasRef} />
          </div>
          <div className="grid grid-cols-3 gap-2 pt-4 mt-3 border-t border-slate-100 text-center text-xs">
            <div>
              <p className="font-bold text-emerald-700">{metrics.forSale}</p>
              <p className="text-slate-500">Satışta</p>
            </div>
            <div>
              <p className="font-bold text-amber-600">{metrics.reserved}</p>
              <p className="text-slate-500">Rezerve</p>
            </div>
            <div>
              <p className="font-bold text-slate-700">{metrics.soldCount}</p>
              <p className="text-slate-500">Satıldı</p>
            </div>
          </div>
        </div>
      </div>

      {/* Son Eklenen Araçlar & Son Satışlar */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-navy-900">Son Eklenen Araçlar</h2>
            <button
              type="button"
              onClick={() => onNavigate('vehicles')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Tümünü Gör
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {recentVehicles.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">Henüz araç eklenmemiş.</p>
            ) : (
              recentVehicles.map((v) => (
                <div
                  key={v.id}
                  onClick={() => onOpenVehicleDetail(v.id)}
                  className="px-5 py-3 flex items-center gap-3.5 cursor-pointer table-row-hover transition"
                >
                  <img
                    src={v.photo}
                    alt={`${v.brand} ${v.model}`}
                    className="w-14 h-11 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy-900 truncate">
                      {v.brand} {v.model} {v.pkg || ''}
                    </p>
                    <p className="text-xs text-slate-500">
                      {v.year} • {formatNum(v.km)} km • {v.plate}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-navy-900">{formatTRY(v.targetPrice)}</p>
                    <div className="mt-1">
                      <StatusBadge status={v.status} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-navy-900">Son Satış İşlemleri</h2>
            <button
              type="button"
              onClick={() => onNavigate('sales')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Tümünü Gör
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {recentSales.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">Henüz satış kaydı yok.</p>
            ) : (
              recentSales.map((s) => {
                const v = vehicles.find((x) => x.id === s.vehicleId);
                const c = customers.find((x) => x.id === s.customerId);
                return (
                  <div key={s.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-900 truncate">
                        {v ? `${v.brand} ${v.model} (${v.plate})` : 'Silinmiş Araç'}
                      </p>
                      <p className="text-xs text-slate-500">
                        Alıcı: {c ? c.fullName : '-'} • {formatDate(s.saleDate)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-navy-900">{formatTRY(s.salePrice)}</p>
                      <p
                        className={`text-[11px] font-semibold mt-0.5 inline-flex items-center gap-1 ${
                          s.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        <Coins className="w-3 h-3" />
                        Kâr: {formatTRY(s.netProfit)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
