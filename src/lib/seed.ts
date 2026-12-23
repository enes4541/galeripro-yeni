import type { GaleriProDB } from '../types';
import { PRESET_PHOTOS } from './constants';

export async function createSeedDB(): Promise<GaleriProDB> {
  const t1 = 't_yildiz';
  const t2 = 't_ege';

  return {
    tenants: [
      {
        id: t1,
        name: 'Yıldız Otomotiv',
        phone: '0236 412 10 20',
        address: 'Atatürk Bulvarı No:45, Manisa',
        taxOffice: 'Mesir V.D.',
        taxNumber: '9120458821',
        plan: 'Profesyonel Plan',
        vehicleLimit: 100,
        createdAt: '2026-01-15'
      },
      {
        id: t2,
        name: 'Ege Auto Center',
        phone: '0232 344 88 90',
        address: 'Bornova Oto Galericiler Sitesi Blok B-12, İzmir',
        taxOffice: 'Bornova V.D.',
        taxNumber: '3240981123',
        plan: 'Kurumsal Plan',
        vehicleLimit: 500,
        createdAt: '2026-03-02'
      }
    ],
    users: [
      {
        id: 'u_1',
        tenantId: t1,
        fullName: 'Serkan Yıldız',
        email: 'demo@yildizotomotiv.com',
        role: 'Galeri Sahibi'
      },
      {
        id: 'u_2',
        tenantId: t2,
        fullName: 'Ece Demir',
        email: 'info@egeauto.com',
        role: 'Galeri Sahibi'
      }
    ],
    vehicles: [
      {
        id: 'v_1',
        tenantId: t1,
        brand: 'BMW',
        model: '320i',
        pkg: 'M Sport',
        year: 2022,
        km: 42500,
        fuel: 'Benzin',
        transmission: 'Otomatik',
        engine: '1.6',
        color: 'Beyaz',
        plate: '45 YLD 320',
        vin: 'WBA5R11020FL89210',
        purchasePrice: 2150000,
        targetPrice: 2450000,
        purchaseDate: '2026-10-12',
        status: 'Satışta',
        photo: PRESET_PHOTOS[0].url,
        description:
          'Hatasız, boyasız, yetkili servis bakımlı. Sunroof, Harman Kardon ses sistemi ve lazer far mevcut.'
      },
      {
        id: 'v_2',
        tenantId: t1,
        brand: 'Volvo',
        model: 'XC40',
        pkg: 'Inscription',
        year: 2023,
        km: 28000,
        fuel: 'Hibrit',
        transmission: 'Otomatik',
        engine: '1.5',
        color: 'Lacivert',
        plate: '45 YLD 040',
        vin: 'YV1XZ15VDL2410987',
        purchasePrice: 2320000,
        targetPrice: 2680000,
        purchaseDate: '2026-11-05',
        status: 'Rezerve',
        photo: PRESET_PHOTOS[1].url,
        description:
          'İlk sahibinden, panoramik cam tavan, 360 kamera ve pilot assist paketi. Kapora alındı.'
      },
      {
        id: 'v_3',
        tenantId: t1,
        brand: 'BMW',
        model: '520i',
        pkg: 'Luxury Line',
        year: 2020,
        km: 78500,
        fuel: 'Benzin',
        transmission: 'Otomatik',
        engine: '1.6',
        color: 'Gümüş Gri',
        plate: '35 MRK 520',
        vin: 'WBAJA11070WC55102',
        purchasePrice: 2280000,
        targetPrice: 2590000,
        purchaseDate: '2026-08-20',
        status: 'Satıldı',
        photo: PRESET_PHOTOS[2].url,
        description:
          'Vakumlu kapı, hayalet ekran, ısıtmalı deri koltuklar. Tüm bakımları yeni yapıldı.'
      },
      {
        id: 'v_4',
        tenantId: t1,
        brand: 'Volkswagen',
        model: 'Golf',
        pkg: 'R-Line',
        year: 2021,
        km: 54000,
        fuel: 'Benzin',
        transmission: 'Otomatik',
        engine: '1.5',
        color: 'Siyah',
        plate: '45 GLF 099',
        vin: 'WVWZZZCDZMW112340',
        purchasePrice: 1380000,
        targetPrice: 1620000,
        purchaseDate: '2026-09-14',
        status: 'Satıldı',
        photo: PRESET_PHOTOS[3].url,
        description:
          'Matrix LED far, IQ.Drive sürüş desteği, tramer kayıtsız temiz aile aracı.'
      },
      {
        id: 'v_5',
        tenantId: t1,
        brand: 'Mercedes-Benz',
        model: 'C200',
        pkg: 'AMG Line',
        year: 2021,
        km: 61000,
        fuel: 'Hibrit',
        transmission: 'Otomatik',
        engine: '1.5',
        color: 'Beyaz',
        plate: '45 MRC 200',
        vin: 'W1K2050771R641200',
        purchasePrice: 2410000,
        targetPrice: 2740000,
        purchaseDate: '2026-12-03',
        status: 'Satışta',
        photo: PRESET_PHOTOS[0].url,
        description:
          'Burmester ses sistemi, gece paketi, elektrikli hafızalı koltuk.'
      },
      {
        id: 'v_6',
        tenantId: t1,
        brand: 'Audi',
        model: 'A4',
        pkg: 'S-Line',
        year: 2019,
        km: 92000,
        fuel: 'Dizel',
        transmission: 'Otomatik',
        engine: '2.0',
        color: 'Gümüş Gri',
        plate: '06 AUD 404',
        vin: 'WAUZZZF48KA088711',
        purchasePrice: 1620000,
        targetPrice: 1860000,
        purchaseDate: '2026-07-08',
        status: 'Satıldı',
        photo: PRESET_PHOTOS[2].url,
        description: 'Quattro 4x4, sanal kokpit, düzenli servis geçmişi.'
      },
      {
        id: 'v_ege_1',
        tenantId: t2,
        brand: 'Volkswagen',
        model: 'Polo',
        pkg: 'Style',
        year: 2023,
        km: 19500,
        fuel: 'Benzin',
        transmission: 'Otomatik',
        engine: '1.0',
        color: 'Siyah',
        plate: '35 EGE 101',
        vin: 'WVWZZZAWZPU004123',
        purchasePrice: 1090000,
        targetPrice: 1275000,
        purchaseDate: '2026-11-18',
        status: 'Satışta',
        photo: PRESET_PHOTOS[3].url,
        description: 'Sıfır ayarında, geri görüş kameralı, garantisi devam ediyor.'
      }
    ],
    customers: [
      {
        id: 'c_1',
        tenantId: t1,
        fullName: 'Murat Özdemir',
        phone: '0532 455 12 34',
        email: 'murat.ozdemir@mail.com',
        address: 'Şehzadeler, Manisa',
        notes: 'Peşin alıcı, sedan ve yüksek donanım tercih ediyor.',
        interestedVehicleIds: ['v_1']
      },
      {
        id: 'c_2',
        tenantId: t1,
        fullName: 'Ayşe Karahan',
        phone: '0505 881 29 40',
        email: 'ayse.karahan@mail.com',
        address: 'Turgutlu, Manisa',
        notes: 'Volvo XC40 için 100.000 TL kapora bırakıldı. Kredi onayı bekleniyor.',
        interestedVehicleIds: ['v_2']
      },
      {
        id: 'c_3',
        tenantId: t1,
        fullName: 'Hakan Aydın',
        phone: '0544 310 77 88',
        email: 'hakan.aydin@mail.com',
        address: 'Ahmetli, Manisa',
        notes: 'Sadık müşteri, 2. aracını galerimizden aldı.',
        interestedVehicleIds: []
      },
      {
        id: 'c_4',
        tenantId: t1,
        fullName: 'Zeynep Çelik',
        phone: '0533 619 04 55',
        email: 'zeynep.celik@mail.com',
        address: 'Karşıyaka, İzmir',
        notes: 'Şirket adına faturalı alım yaptı.',
        interestedVehicleIds: ['v_5']
      },
      {
        id: 'c_ege_1',
        tenantId: t2,
        fullName: 'Burak Şahin',
        phone: '0535 111 22 33',
        email: 'burak@mail.com',
        address: 'Bornova, İzmir',
        notes: 'İlk aracı için bakıyor.',
        interestedVehicleIds: ['v_ege_1']
      }
    ],
    expenses: [
      {
        id: 'e_1',
        tenantId: t1,
        vehicleId: 'v_1',
        category: 'Ekspertiz',
        amount: 8500,
        date: '2026-10-12',
        description: 'TSE belgeli tam kapsamlı ekspertiz'
      },
      {
        id: 'e_2',
        tenantId: t1,
        vehicleId: 'v_1',
        category: 'Araç Bakım',
        amount: 14500,
        date: '2026-10-15',
        description: 'Detaylı iç-dış kuaför ve pasta cila'
      },
      {
        id: 'e_3',
        tenantId: t1,
        vehicleId: 'v_3',
        category: 'Ekspertiz',
        amount: 9000,
        date: '2026-08-20',
        description: 'Satın alma ekspertiz raporu'
      },
      {
        id: 'e_4',
        tenantId: t1,
        vehicleId: 'v_3',
        category: 'Araç Bakım',
        amount: 22000,
        date: '2026-08-25',
        description: 'Periyodik yağ ve balata değişimi'
      },
      {
        id: 'e_5',
        tenantId: t1,
        vehicleId: 'v_3',
        category: 'Noter',
        amount: 2800,
        date: '2026-09-10',
        description: 'Satış noter masrafı'
      },
      {
        id: 'e_6',
        tenantId: t1,
        vehicleId: 'v_4',
        category: 'Ekspertiz',
        amount: 7500,
        date: '2026-09-14',
        description: 'Kaporta & motor ekspertiz'
      },
      {
        id: 'e_7',
        tenantId: t1,
        vehicleId: 'v_6',
        category: 'Araç Bakım',
        amount: 19500,
        date: '2026-07-12',
        description: 'Triger kayışı ve ağır bakım'
      },
      {
        id: 'e_8',
        tenantId: t1,
        vehicleId: null,
        category: 'Reklam',
        amount: 18500,
        date: '2026-12-01',
        description: 'Aylık ilan portalı mağaza paketi'
      },
      {
        id: 'e_9',
        tenantId: t1,
        vehicleId: null,
        category: 'Yakıt',
        amount: 6400,
        date: '2026-12-10',
        description: 'Galeri içi test sürüşü ve transfer yakıtı'
      },
      {
        id: 'e_ege_1',
        tenantId: t2,
        vehicleId: 'v_ege_1',
        category: 'Ekspertiz',
        amount: 7000,
        date: '2026-11-18',
        description: 'Ekspertiz kontrolü'
      }
    ],
    sales: [
      {
        id: 's_1',
        tenantId: t1,
        vehicleId: 'v_6',
        customerId: 'c_3',
        purchasePrice: 1620000,
        totalExpenses: 19500,
        salePrice: 1845000,
        netProfit: 205500,
        saleDate: '2026-07-29',
        paymentMethod: 'Havale/EFT',
        notes: 'Noter devri tamamlandı.'
      },
      {
        id: 's_2',
        tenantId: t1,
        vehicleId: 'v_3',
        customerId: 'c_4',
        purchasePrice: 2280000,
        totalExpenses: 33800,
        salePrice: 2580000,
        netProfit: 266200,
        saleDate: '2026-09-10',
        paymentMethod: 'Havale/EFT',
        notes: 'Kurumsal faturalı satış.'
      },
      {
        id: 's_3',
        tenantId: t1,
        vehicleId: 'v_4',
        customerId: 'c_3',
        purchasePrice: 1380000,
        totalExpenses: 7500,
        salePrice: 1610000,
        netProfit: 222500,
        saleDate: '2026-12-08',
        paymentMethod: 'Kredi + Nakit',
        notes: 'Teslimat yapıldı, yedek anahtar verildi.'
      }
    ],
    notifications: [
      {
        id: 'n_1',
        tenantId: t1,
        title: 'Satış Tamamlandı',
        message: 'Volkswagen Golf R-Line (45 GLF 099) satıldı. Net kâr: 222.500 TL',
        date: '2026-12-08',
        read: false
      },
      {
        id: 'n_2',
        tenantId: t1,
        title: 'Araç Rezerve Edildi',
        message: 'Volvo XC40 (45 YLD 040) Ayşe Karahan için rezerve durumunda.',
        date: '2026-12-05',
        read: false
      },
      {
        id: 'n_3',
        tenantId: t1,
        title: 'Yeni Araç Eklendi',
        message: 'Mercedes-Benz C200 AMG Line stoğa eklendi.',
        date: '2026-12-03',
        read: true
      },
      {
        id: 'n_ege_1',
        tenantId: t2,
        title: 'Hoş Geldiniz',
        message: 'Ege Auto Center izole paneliniz kullanıma hazır.',
        date: '2026-11-18',
        read: false
      }
    ]
  };
}
