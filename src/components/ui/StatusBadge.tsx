import React from 'react';
import type { VehicleStatus } from '../../types';

export const StatusBadge: React.FC<{ status: VehicleStatus }> = ({ status }) => {
  const styles: Record<VehicleStatus, string> = {
    Satışta: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Rezerve: 'bg-amber-50 text-amber-700 border border-amber-200',
    Satıldı: 'bg-slate-100 text-slate-600 border border-slate-200'
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        styles[status] || styles.Satıldı
      }`}
    >
      {status}
    </span>
  );
};
