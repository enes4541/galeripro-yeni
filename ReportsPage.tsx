import React, { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { FileSpreadsheet, Printer } from 'lucide-react';
import type { ReportTabId } from '../types';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatTRY, todayISO } from '../lib/format';
import { exportToCSV } from '../services/export';

const REPORT_TABS: { id: ReportTabId; label: string }[] = [
  { id: 'daily', label: 'Günlük Satış' },
  { id: 'monthly', label: 'Aylık Satış' },
  { id: 'yearly', label: 'Yıllık Satış' },
  { id: 'vehicleProfit', label: 'Araç Bazında Kâr' },
  { id: 'expenses', label: 'Toplam Gider' },
  { id: 'topProfit', label: 'En Çok Kâr Getirenler' }
];

interface ReportData {
  title: string;
  headers: string[];
  rows: (string | number)[][];
  chartLabels: string[];
  chartValues: number[];
  chartLabel: string;
}

export const ReportsPage: React.FC = () => {
  const { sales, vehicles, expenses, vehicleExpensesTotal } = useApp();
  const { showToast } = useToast();
  const [tab, setTab] = useState<ReportTabId>('monthly');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const reportData: ReportData = useMemo(() => {
    if (tab === 'daily') {
      const map: Record<string, { count: number; revenue: number; profit: number }> = {};
      sales.forEach((s) => {
        const k = s.saleDate || '-';
        if (!map[k]) map[k] = { count: 0, revenue: 0, profit: 0 };
        map[k].count++;
        map[k].revenue += s.salePrice;
        map[k].profit += s.netProfit;
      });
      const keys = Object.keys(map).sort().reverse();
      return {
        title: 'Günlük Satış Raporu',
        headers: ['Tarih', 'Satış Adedi', 'Toplam Ciro (TL)', 'Net Kâr (TL)'],
        rows: keys.map((k) => [formatDate(k), map[k].count, map[k].revenue, map[k].profit]),
        chartLabels: [...keys].reverse().map((k) => formatDate(k)),
        chartValues: [...keys].reverse().map((k) => map[k].profit),
        chartLabel: 'Günlük Net Kâr'
      };
    }

    if (tab === 'monthly') {
      const map: Record<string, { count: number; revenue: number; profit: number }> = {};
      sales.forEach((s) => {
        const k = (s.saleDate || '').slice(0, 7) || '-';
        if (!map[k]) map[k] = { count: 0, revenue: 0, profit: 0 };
        map[k].count++;
        map[k].revenue += s.salePrice;
        map[k].profit += s.netProfit;
      });
      const keys = Object.keys(map).sort().reverse();
      return {
        title: 'Aylık Satış Raporu',
        headers: ['Ay', 'Satış Adedi', 'Toplam Ciro (TL)', 'Net Kâr (TL)'],
        rows: keys.map((k) => [k, map[k].count, map[k].revenue, map[k].profit]),
        chartLabels: [...keys].reverse(),
        chartValues: [...keys].reverse().map((k) => map[k].revenue),
        chartLabel: 'Aylık Satış Cirosu'
      };
    }

    if (tab === 'yearly') {
      const map: Record<string, { count: number; revenue: number; profit: number }> = {};
      sales.forEach((s) => {
        const k = (s.saleDate || '').slice(0, 4) || '-';
        if (!map[k]) map[k] = { count: 0, revenue: 0, profit: 0 };
        map[k].count++;
        map[k].revenue += s.salePrice;
        map[k].profit += s.netProfit;
      });
      const keys = Object.keys(map).sort().reverse();
      return {
        title: 'Yıllık Satış Raporu',
        headers: ['Yıl', 'Satış Adedi', 'Toplam Ciro (TL)', 'Net Kâr (TL)'],
        rows: keys.map((k) => [k, map[k].count, map[k].revenue, map[k].profit]),
        chartLabels: [...keys].reverse(),
        chartValues: [...keys].reverse().map((k) => map[k].revenue),
        chartLabel: 'Yıllık Satış Cirosu'
      };
    }

    if (tab === 'vehicleProfit') {
      return {
        title: 'Araç Bazında Kâr Raporu',
        headers: ['Araç', 'Plaka', 'Durum', 'Alış (TL)', 'Gider (TL)', 'Satış / Hedef (TL)', 'Kâr (TL)'],
        rows: vehicles.map((v) => {
          const s = sales.find((x) => x.vehicleId === v.id);
          const exp = vehicleExpensesTotal(v.id);
          const sp = s ? s.salePrice : v.targetPrice;
          const pr = s ? s.netProfit : sp - v.purchasePrice - exp;
          return [`${v.brand} ${v.model}`, v.plate, v.status, v.purchasePrice, exp, sp, pr];
        }),
        chartLabels: vehicles.map((v) => v.plate),
        chartValues: vehicles.map((v) => {
          const s = sales.find((x) => x.vehicleId === v.id);
          const exp = vehicleExpensesTotal(v.id);
          return s ? s.netProfit : v.targetPrice - v.purchasePrice - exp;
        }),
        chartLabel: 'Araç Kârı (Gerçekleşen / Tahmini)'
      };
    }

    if (tab === 'expenses') {
      const map: Record<string, number> = {};
      expenses.forEach((e) => {
        map[e.category] = (map[e.category] || 0) + e.amount;
      });
      const keys = Object.keys(map);
      return {
        title: 'Kategori Bazlı Toplam Gider Raporu',
        headers: ['Gider Kategorisi', 'Kayıt Sayısı', 'Toplam Tutar (TL)'],
        rows: keys.map((k) => [k, expenses.filter((e) => e.category === k).length, map[k]]),
        chartLabels: keys,
        chartValues: keys.map((k) => map[k]),
        chartLabel: 'Toplam Gider (TL)'
      };
    }

    const sorted = [...sales].sort((a, b) => b.netProfit - a.netProfit);
    return {
      title: 'En Çok Kâr Getiren Araçlar',
      headers: ['Sıra', 'Araç', 'Plaka', 'Satış Tarihi', 'Satış Fiyatı (TL)', 'Net Kâr (TL)'],
      rows: sorted.map((s, idx) => {
        const v = vehicles.find((x) => x.id === s.vehicleId);
        return [
          idx + 1,
          v ? `${v.brand} ${v.model}` : '-',
          v ? v.plate : '-',
          formatDate(s.saleDate),
          s.salePrice,
          s.netProfit
        ];
      }),
      chartLabels: sorted.map((s) => {
        const v = vehicles.find((x) => x.id === s.vehicleId);
        return v ? v.plate : '-';
      }),
      chartValues: sorted.map((s) => s.netProfit),
      chartLabel: 'Net Kâr (TL)'
    };
  }, [tab, sales, vehicles, expenses, vehicleExpensesTotal]);

  useEffect(() => {
    if (!canvasRef.current || reportData.chartLabels.length === 0) return;
    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: reportData.chartLabels,
        datasets: [
          {
            label: reportData.chartLabel,
            data: reportData.chartValues,
            backgroundColor: tab === 'expenses' ? '#dc2626' : '#1e3a8a',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => formatTRY(Number(ctx.raw))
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
    return () => chart.destroy();
  }, [reportData, tab]);

  const handleExportCSV = () => {
    exportToCSV(
      `galeripro_${tab}_raporu_${todayISO()}.csv`,
      reportData.headers,
      reportData.rows
    );
    showToast('Excel uyumlu CSV raporu indirildi.');
  };

  return (
    <div className="space-y-4">
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {REPORT_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (CSV) İndir
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" /> PDF / Yazdır
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm print-shadow-none space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-navy-900">{reportData.title}</h2>
            <p className="text-xs text-slate-500">Oluşturulma tarihi: {formatDate(todayISO())}</p>
          </div>
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
            GaleriPro Rapor
          </span>
        </div>

        <div className="h-60 relative">
          <canvas ref={canvasRef} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
              <tr>
                {reportData.headers.map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportData.rows.length === 0 ? (
                <tr>
                  <td colSpan={reportData.headers.length} className="p-6 text-center text-slate-400">
                    Raporlanacak veri bulunamadı.
                  </td>
                </tr>
              ) : (
                reportData.rows.map((row, idx) => (
                  <tr key={idx} className="table-row-hover">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-2.5 text-slate-700">
                        {typeof cell === 'number' &&
                        reportData.headers[ci].includes('(TL)')
                          ? formatTRY(cell)
                          : cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
