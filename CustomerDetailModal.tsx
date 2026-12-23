import React from 'react';
import type { Customer } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatDate, formatTRY } from '../../lib/format';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';

interface CustomerDetailModalProps {
  customer: Customer | null;
  onClose: () => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  onClose
}) => {
  const { sales, vehicles } = useApp();

  if (!customer) return null;

  const purchased = sales.filter((s) => s.customerId === customer.id);
  const interested = (customer.interestedVehicleIds || [])
    .map((vid) => vehicles.find((v) => v.id === vid))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  return (
    <Modal open={Boolean(customer)} title={customer.fullName} sizeClass="max-w-xl" onClose={onClose}>
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
          <div>
            <p className="text-slate-400 text-[10px]">Telefon</p>
            <p className="font-semibold text-navy-900">{customer.phone}</p>
          </div>
          <div>
            <p className="text-slate-400 text-[10px]">E-posta</p>
            <p className="font-semibold text-navy-900">{customer.email || '-'}</p>
          </div>
          <div className="col-span-2">
            <p className="text-slate-400 text-[10px]">Adres</p>
            <p className="font-semibold text-navy-900">{customer.address || '-'}</p>
          </div>
          <div className="col-span-2">
            <p className="text-slate-400 text-[10px]">Notlar</p>
            <p className="text-slate-600">{customer.notes || '-'}</p>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-navy-900 mb-2">
            Satın Aldığı Araçlar ({purchased.length})
          </h4>
          {purchased.length === 0 ? (
            <p className="text-slate-400 border border-dashed border-slate-200 rounded-xl p-3 text-center">
              Henüz satın alma kaydı yok.
            </p>
          ) : (
            <div className="space-y-2">
              {purchased.map((s) => {
                const v = vehicles.find((x) => x.id === s.vehicleId);
                return (
                  <div
                    key={s.id}
                    className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-navy-900">
                        {v ? `${v.brand} ${v.model} (${v.plate})` : 'Araç'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatDate(s.saleDate)} • {s.paymentMethod}
                      </p>
                    </div>
                    <p className="font-bold text-emerald-700">{formatTRY(s.salePrice)}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h4 className="font-bold text-navy-900 mb-2">
            İlgilendiği Araçlar ({interested.length})
          </h4>
          {interested.length === 0 ? (
            <p className="text-slate-400 border border-dashed border-slate-200 rounded-xl p-3 text-center">
              İlgilenilen araç belirtilmemiş.
            </p>
          ) : (
            <div className="space-y-2">
              {interested.map((v) => (
                <div
                  key={v.id}
                  className="border border-slate-200 rounded-xl p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-navy-900">
                      {v.brand} {v.model} {v.pkg || ''}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {v.plate} • {formatTRY(v.targetPrice)}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
