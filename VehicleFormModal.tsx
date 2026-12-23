import React, { useEffect, useState } from 'react';
import type { FuelType, TransmissionType, Vehicle, VehicleStatus } from '../../types';
import {
  FUEL_TYPES,
  PRESET_PHOTOS,
  TRANSMISSIONS,
  VEHICLE_STATUSES
} from '../../lib/constants';
import { todayISO } from '../../lib/format';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { validateVehiclePhotoFile } from '../../services/storage';
import { Modal } from '../ui/Modal';

interface VehicleFormModalProps {
  open: boolean;
  editingVehicle: Vehicle | null;
  onClose: () => void;
}

export const VehicleFormModal: React.FC<VehicleFormModalProps> = ({
  open,
  editingVehicle,
  onClose
}) => {
  const { saveVehicle } = useApp();
  const { showToast } = useToast();

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [pkg, setPkg] = useState('');
  const [year, setYear] = useState(2022);
  const [km, setKm] = useState(0);
  const [fuel, setFuel] = useState<FuelType>('Benzin');
  const [transmission, setTransmission] = useState<TransmissionType>('Otomatik');
  const [engine, setEngine] = useState('');
  const [color, setColor] = useState('');
  const [plate, setPlate] = useState('');
  const [vin, setVin] = useState('');
  const [status, setStatus] = useState<VehicleStatus>('Satışta');
  const [purchaseDate, setPurchaseDate] = useState(todayISO());
  const [purchasePrice, setPurchasePrice] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [photo, setPhoto] = useState<string>(PRESET_PHOTOS[0].url);
  const [photoPath, setPhotoPath] = useState<string | undefined>(undefined);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingVehicle) {
      setBrand(editingVehicle.brand);
      setModel(editingVehicle.model);
      setPkg(editingVehicle.pkg || '');
      setYear(editingVehicle.year);
      setKm(editingVehicle.km);
      setFuel(editingVehicle.fuel);
      setTransmission(editingVehicle.transmission);
      setEngine(editingVehicle.engine || '');
      setColor(editingVehicle.color || '');
      setPlate(editingVehicle.plate);
      setVin(editingVehicle.vin || '');
      setStatus(editingVehicle.status);
      setPurchaseDate(editingVehicle.purchaseDate || todayISO());
      setPurchasePrice(String(editingVehicle.purchasePrice));
      setTargetPrice(String(editingVehicle.targetPrice));
      setPhoto(editingVehicle.photo || PRESET_PHOTOS[0].url);
      setPhotoPath(editingVehicle.photoPath);
      setPhotoFile(null);
      setDescription(editingVehicle.description || '');
    } else {
      setBrand('');
      setModel('');
      setPkg('');
      setYear(2022);
      setKm(0);
      setFuel('Benzin');
      setTransmission('Otomatik');
      setEngine('');
      setColor('');
      setPlate('');
      setVin('');
      setStatus('Satışta');
      setPurchaseDate(todayISO());
      setPurchasePrice('');
      setTargetPrice('');
      setPhoto(PRESET_PHOTOS[0].url);
      setPhotoPath(undefined);
      setPhotoFile(null);
      setDescription('');
    }
    setError('');
  }, [open, editingVehicle]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateVehiclePhotoFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setError('');
    setPhotoFile(file);
    setPhotoPath(undefined);
    const previewUrl = URL.createObjectURL(file);
    setPhoto(previewUrl);
    showToast('Fotoğraf yükleme için hazırlandı.', 'info');
  };

  const handleSelectPreset = (url: string) => {
    setPhoto(url);
    setPhotoFile(null);
    setPhotoPath(undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const pPrice = Number(purchasePrice);
    const tPrice = Number(targetPrice);
    if (!brand.trim() || !model.trim() || !plate.trim()) {
      setError('Marka, model ve plaka alanları zorunludur.');
      return;
    }
    if (isNaN(pPrice) || pPrice <= 0 || isNaN(tPrice) || tPrice <= 0) {
      setError('Alış ve satış fiyatları sıfırdan büyük olmalıdır.');
      return;
    }

    setSaving(true);
    try {
      const res = await saveVehicle(
        {
          brand: brand.trim(),
          model: model.trim(),
          pkg: pkg.trim(),
          year: Number(year),
          km: Number(km),
          fuel,
          transmission,
          engine: engine.trim(),
          color: color.trim(),
          plate: plate.trim().toUpperCase(),
          vin: vin.trim().toUpperCase(),
          status,
          purchaseDate,
          purchasePrice: pPrice,
          targetPrice: tPrice,
          photo,
          photoPath,
          description: description.trim()
        },
        editingVehicle?.id,
        photoFile
      );
      if (!res.ok) {
        setError(res.error || 'Araç kaydedilemedi.');
        return;
      }
      showToast(editingVehicle ? 'Araç bilgileri güncellendi.' : 'Yeni araç stoğa eklendi.');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={editingVehicle ? 'Aracı Düzenle' : 'Yeni Araç Ekle'}
      sizeClass="max-w-3xl"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Marka *</label>
            <input
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="BMW"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Model *</label>
            <input
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="320i"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Paket</label>
            <input
              value={pkg}
              onChange={(e) => setPkg(e.target.value)}
              placeholder="M Sport"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Model Yılı *</label>
            <input
              type="number"
              min={1980}
              max={2027}
              required
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Kilometre *</label>
            <input
              type="number"
              min={0}
              required
              value={km}
              onChange={(e) => setKm(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Yakıt Türü</label>
            <select
              value={fuel}
              onChange={(e) => setFuel(e.target.value as FuelType)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {FUEL_TYPES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Vites Türü</label>
            <select
              value={transmission}
              onChange={(e) => setTransmission(e.target.value as TransmissionType)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {TRANSMISSIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Motor Hacmi</label>
            <input
              value={engine}
              onChange={(e) => setEngine(e.target.value)}
              placeholder="1.6"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Renk</label>
            <input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Beyaz"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Plaka *</label>
            <input
              required
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="45 ABC 123"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs uppercase font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Araç Durumu</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as VehicleStatus)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {VEHICLE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Şasi Numarası</label>
            <input
              value={vin}
              onChange={(e) => setVin(e.target.value)}
              placeholder="WBA..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Alış Tarihi *</label>
            <input
              type="date"
              required
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Alış Fiyatı (TL) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              placeholder="1500000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Hedef Satış Fiyatı (TL) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder="1750000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-2">
            Araç Fotoğrafı (Hazır stüdyo görseli seçin veya JPEG/PNG/WebP yükleyin)
          </label>
          <div className="grid grid-cols-4 gap-2.5 mb-2.5">
            {PRESET_PHOTOS.map((p) => (
              <button
                key={p.url}
                type="button"
                onClick={() => handleSelectPreset(p.url)}
                className={`rounded-xl overflow-hidden border-2 ${
                  photo === p.url
                    ? 'border-blue-600 ring-2 ring-blue-100'
                    : 'border-slate-200'
                } transition`}
              >
                <img src={p.url} alt={p.label} className="w-full h-14 object-cover" />
              </button>
            ))}
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-700 file:text-xs file:font-semibold hover:file:bg-slate-200"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Araç Açıklaması</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Araç durumu, donanım, ekspertiz özeti..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>

        {error && (
          <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="pt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Vazgeç
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-xs font-semibold"
          >
            {saving
              ? 'Kaydediliyor...'
              : editingVehicle
              ? 'Değişiklikleri Kaydet'
              : 'Aracı Kaydet'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
