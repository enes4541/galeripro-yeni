# GaleriPro — React + Vite + TypeScript + Supabase SaaS

Mevcut **GaleriPro** light tasarımını ve tüm özelliklerini koruyarak hazırlanmış; **Supabase Auth**, **Supabase PostgreSQL (RLS + RPC)** ve **private Supabase Storage** ile çalışan çoklu galeri (multi-tenant) oto galeri yönetim sistemi.

## Özellikler
- **Tasarım ve Modüller:** Mevcut light tema, navy/mavi palet, Ana Panel (Chart.js grafikleri), Araç Yönetimi, Müşteriler, Alış ve Satış, Giderler, Raporlar (6 sekme, CSV/PDF yazdır) ve Galeri Ayarları.
- **Kimlik Doğrulama (Supabase Auth):** E-posta/şifre ile giriş, yeni galeri kaydı (`options.data` içinde `gallery_name`, `full_name`, `phone` göndererek `handle_new_user()` tetikleyicisiyle otomatik galeri + `owner` profil oluşturma), e-posta doğrulama bilgilendirmesi, çıkış ve `onAuthStateChange` oturum yenileme.
- **Çoklu Galeri Veri İzolasyonu (RLS):** Tüm sorgu ve işlemler aktif `gallery_id` değeriyle filtrelenir; veritabanında Supabase RLS politikaları izolasyonu zorunlu kılar. `profiles.gallery_id`, `profiles.role`, `galleries.plan` ve `galleries.vehicle_limit` istemci tarafından değiştirilemez.
- **Güvenli Satış Akışı (RPC):** `public.sales` tablosuna istemciden doğrudan `INSERT`/`UPDATE`/`DELETE` yapılmaz. Satış oluşturma ve iptal işlemleri yalnızca `complete_sale` ve `revert_sale` (soft-cancel) RPC fonksiyonlarını kullanır.
- **Özel Fotoğraf Depolama (Private Storage):** Araç görselleri `vehicle-photos` özel bucket'ında `<gallery_id>/<vehicle_id>/<dosya>` yoluyla tutulur (JPEG/PNG/WebP, maks. 5 MB) ve `createSignedUrl` ile imzalı olarak görüntülenir.

## Kurulum ve Çalıştırma
```bash
cp .env.example .env.local
# .env.local içine VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY değerlerini girin.
# DİKKAT: service_role anahtarını frontend tarafına KESİNLİKLE eklemeyin.

npm install
npm run typecheck
npm run build
npm run dev
```

## Ortam Değişkenleri (`.env.local` / Vercel)
| Değişken | Açıklama |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase projesinin Project URL değeri |
| `VITE_SUPABASE_ANON_KEY` | Supabase projesinin `anon` (public) API anahtarı |

## Klasör Yapısı
```
galeripro-saas/
├── public/images/         # Hazır stüdyo araç görselleri
├── src/
│   ├── components/
│   │   ├── layout/        # Sidebar, Topbar, AppShell
│   │   ├── modals/        # Araç, Müşteri, Satış, Gider modalları
│   │   └── ui/            # Modal, StatusBadge, ToastContainer
│   ├── context/           # AppContext, ToastContext, ConfirmContext
│   ├── lib/               # supabase istemcisi, constants, format (seed/storage eski referans olarak durur, aktif kullanılmaz)
│   ├── pages/             # AuthPage, Dashboard, Vehicles, Customers, Sales, Expenses, Reports, Settings
│   ├── services/          # auth.ts, repository.ts, mappers.ts, storage.ts, export.ts
│   └── types/             # index.ts (UI tipleri), database.ts (Supabase şema tipleri)
```
