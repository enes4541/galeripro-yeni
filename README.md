# GaleriPro — React + Vite + TypeScript SaaS Altyapısı

Mevcut **GaleriPro** HTML uygulamasının tasarımını ve tüm özelliklerini birebir koruyarak oluşturulmuş, modüler ve Supabase + Vercel entegrasyonuna hazır React + Vite + TypeScript + Tailwind CSS projesi.

## Bu Aşamada Neler Yapıldı?
- Mevcut HTML dosyasındaki **light tema**, **navy/mavi** renk paleti, **sidebar**, **topbar**, **bildirim dropdown**, **toast**, **onay (confirm) penceresi** ve tüm **modallar** React bileşenlerine ayrıldı.
- Tüm modüller korundu: **Ana Panel (Dashboard + Chart.js grafikleri)**, **Araç Yönetimi**, **Müşteriler**, **Alış ve Satış**, **Giderler**, **Raporlar (6 sekme + CSV + PDF/Yazdır)**, **Galeri Ayarları**.
- Mevcut `galeripro.html` dosyasına **dokunulmadı**.
- **Supabase bağlantısı henüz yapılmadı.** Veri erişim katmanı `src/services/repository.ts` içinde izole edilmiştir; şu an `localStorage` kullanır. Bir sonraki aşamada yalnızca bu katman ve `src/lib/supabase.ts` güncellenerek PostgreSQL + Auth + Storage aktif edilecektir.

## Kurulum ve Çalıştırma
```bash
npm install
npm run dev
```
Tarayıcıda otomatik olarak `http://localhost:5173` adresi açılır.

### Üretim Derlemesi (Vercel)
```bash
npm run typecheck
npm run build
npm run preview
```

## Demo Hesapları
- **Yıldız Otomotiv:** `demo@yildizotomotiv.com` / `123456`
- **Ege Auto Center:** `info@egeauto.com` / `123456`

## Klasör Yapısı
```
galeripro-saas/
├── public/images/         # Araç stüdyo görselleri
├── supabase/              # Sonraki aşamada SQL migration & RLS dosyaları
├── src/
│   ├── components/
│   │   ├── layout/        # Sidebar, Topbar, AppShell
│   │   ├── modals/        # Araç, Müşteri, Satış, Gider modalları
│   │   └── ui/            # Modal, StatusBadge, ToastContainer
│   ├── context/           # AppContext, ToastContext, ConfirmContext
│   ├── lib/               # constants, format, seed, storage, supabase stub
│   ├── pages/             # Auth, Dashboard, Vehicles, Customers, Sales, Expenses, Reports, Settings
│   ├── services/          # repository (localStorage -> ileride Supabase), export (CSV)
│   └── types/             # TypeScript veri modelleri
├── vercel.json
└── .env.example
```
