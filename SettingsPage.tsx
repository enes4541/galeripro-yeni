import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../lib/format';
import { SUPABASE_CONFIG } from '../lib/supabase';

export const SettingsPage: React.FC = () => {
  const { tenant, user, vehicles, updateSettings } = useApp();
  const { showToast } = useToast();

  const [galleryName, setGalleryName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [taxOffice, setTaxOffice] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setGalleryName(tenant?.name || '');
    setPhone(tenant?.phone || '');
    setAddress(tenant?.address || '');
    setTaxOffice(tenant?.taxOffice || '');
    setTaxNumber(tenant?.taxNumber || '');
    setFullName(user?.fullName || '');
  }, [tenant, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateSettings({
        galleryName,
        phone,
        address,
        taxOffice,
        taxNumber,
        fullName
      });
      if (!res.ok) {
        showToast(res.error || 'Ayarlar güncellenemedi.', 'error');
        return;
      }
      showToast('Galeri ayarları güncellendi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-base font-bold text-navy-900">Galeri Firma Bilgileri</h2>
          <p className="text-xs text-slate-500">
            Rapor ve belgelerde görünecek ticari bilgileriniz.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Galeri Adı *
              </label>
              <input
                required
                value={galleryName}
                onChange={(e) => setGalleryName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Telefon</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Adres</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Vergi Dairesi
              </label>
              <input
                value={taxOffice}
                onChange={(e) => setTaxOffice(e.target.value)}
                placeholder="Örn: Mesir V.D."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Vergi Numarası
              </label>
              <input
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="Örn: 9120458821"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Yetkili Ad Soyad
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-xs font-semibold"
            >
              {saving ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <div className="bg-navy-900 text-white rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold">
            SaaS Abonelik Planı
          </span>
          <h3 className="text-lg font-bold mt-1">{tenant?.plan || 'Standart'}</h3>
          <p className="text-xs text-slate-300 mt-1">
            Araç Limiti: {vehicles.length} / {tenant?.vehicleLimit || 50}
          </p>
          <p className="text-xs text-slate-300 mt-0.5">
            Üyelik Tarihi: {formatDate(tenant?.createdAt)}
          </p>
          <div className="mt-4 pt-4 border-t border-white/10 text-[11px] text-blue-100 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            <span>
              Galeri kimliği:{' '}
              <code className="bg-white/10 px-1.5 py-0.5 rounded">{tenant?.id}</code>. Tüm
              kayıtlar RLS ile bu kimlik üzerinden izole tutulur.
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2.5">
          <h3 className="text-sm font-bold text-navy-900">Veritabanı Modu</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Şu anda uygulama{' '}
            <strong className="text-navy-900">
              {SUPABASE_CONFIG.isConnected
                ? `Supabase PostgreSQL (${SUPABASE_CONFIG.projectLabel})`
                : 'Supabase Yapılandırılmadı'}
            </strong>{' '}
            modundadır. Plan ve araç limiti gibi abonelik alanları güvenlik gereği yalnızca sunucu
            tarafından güncellenebilir.
          </p>
        </div>
      </div>
    </div>
  );
};
