import React, { useState } from 'react';
import { BarChart3, CarFront, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { isSupabaseConfigured } from '../lib/supabase';

export const AuthPage: React.FC = () => {
  const { login, register, dataError } = useApp();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [submitting, setSubmitting] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register state
  const [regGallery, setRegGallery] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setSubmitting(true);
    try {
      const res = await login(loginEmail, loginPassword);
      if (!res.ok) {
        setLoginError(res.error || 'Giriş yapılamadı.');
        return;
      }
      showToast('Başarıyla giriş yapıldı.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    setSubmitting(true);
    try {
      const res = await register({
        galleryName: regGallery,
        fullName: regName,
        phone: regPhone,
        email: regEmail,
        password: regPassword
      });
      if (!res.ok) {
        setRegError(res.error || 'Kayıt oluşturulamadı.');
        return;
      }
      if (res.needsEmailConfirmation) {
        setRegSuccess(
          'Hesabınız oluşturuldu! Giriş yapabilmek için e-posta adresinize gönderilen doğrulama bağlantısına tıklayın.'
        );
        showToast('Doğrulama e-postası gönderildi.', 'info');
        return;
      }
      showToast(`${regGallery.trim()} başarıyla oluşturuldu!`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Sol Tanıtım Paneli */}
      <div className="lg:w-[46%] bg-navy-900 text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#60a5fa 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
            <CarFront className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">GaleriPro</span>
            <span className="block text-[11px] text-blue-200 tracking-wide uppercase">
              Ticari SaaS Platformu
            </span>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0">
          <h1 className="text-3xl lg:text-4xl font-bold leading-tight tracking-tight">
            Oto galerinizi tek merkezden, kâr odaklı yönetin.
          </h1>
          <p className="mt-4 text-slate-300 text-sm lg:text-base leading-relaxed max-w-md">
            Araç stoku, müşteri takibi, alış-satış sözleşmeleri, araç bazlı giderler ve
            anlık net kâr raporları. Her galeri için tamamen izole, güvenli ve modern altyapı.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 max-w-md">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-wide">
                <ShieldCheck className="w-4 h-4" /> Veri İzolasyonu
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                Her galeri yalnızca kendi araç, müşteri ve finansal kayıtlarını görür.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-wide">
                <BarChart3 className="w-4 h-4" /> Anlık Net Kâr
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                Bakım, ekspertiz ve noter giderleri satış kârından otomatik düşülür.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 pt-6 border-t border-white/10">
          <span>© 2026 GaleriPro Yazılım A.Ş.</span>
          <span>Ticari Sürüm v2.4</span>
        </div>
      </div>

      {/* Sağ Giriş / Kayıt Form Alanı */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-slate-50">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
          {!isSupabaseConfigured && (
            <p className="mb-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 leading-relaxed">
              Supabase bağlantı ayarları henüz tanımlanmadı. Test projesi{' '}
              <strong>GaleriProtest2</strong> için{' '}
              <code className="bg-amber-100 px-1 py-0.5 rounded">.env.local</code> dosyasına{' '}
              <code className="bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> ve{' '}
              <code className="bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code>{' '}
              değerlerini ekleyin.
            </p>
          )}
          {dataError && (
            <p className="mb-4 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {dataError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setLoginError('');
              }}
              className={`py-2 text-sm rounded-lg transition ${
                tab === 'login'
                  ? 'font-semibold bg-white text-navy-900 shadow-sm'
                  : 'font-medium text-slate-500 hover:text-slate-700'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setRegError('');
                setRegSuccess('');
              }}
              className={`py-2 text-sm rounded-lg transition ${
                tab === 'register'
                  ? 'font-semibold bg-white text-navy-900 shadow-sm'
                  : 'font-medium text-slate-500 hover:text-slate-700'
              }`}
            >
              Yeni Galeri Aç
            </button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-navy-900">Hoş Geldiniz</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Galeri hesabınızla güvenli oturum açın.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  E-posta Adresi
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="ornek@galeriniz.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Şifre</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              {loginError && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {loginError}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-sm font-semibold transition"
              >
                {submitting ? 'Giriş yapılıyor...' : 'Panele Giriş Yap'}
              </button>

              <p className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 leading-relaxed">
                Oturumlar Supabase Auth ile şifreli olarak yönetilir. Yeni bir galeri açmak için{' '}
                <button
                  type="button"
                  onClick={() => setTab('register')}
                  className="text-blue-700 font-semibold hover:underline"
                >
                  Yeni Galeri Aç
                </button>{' '}
                sekmesini kullanabilirsiniz.
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <h2 className="text-xl font-bold text-navy-900">Yeni Galeri Hesabı</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Galerinize özel izole çalışma alanını hemen başlatın.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Galeri / Firma Adı
                </label>
                <input
                  type="text"
                  required
                  value={regGallery}
                  onChange={(e) => setRegGallery(e.target.value)}
                  placeholder="Örn: Başkent Motors"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Yetkili Ad Soyad
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ahmet Kaya"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Telefon</label>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0532 000 00 00"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  E-posta Adresi
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="yetkili@baskentmotors.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Şifre (en az 6 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              {regError && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {regError}
                </p>
              )}
              {regSuccess && (
                <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 leading-relaxed">
                  {regSuccess}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold transition"
              >
                {submitting ? 'Hesap oluşturuluyor...' : 'Galeri Hesabını Oluştur'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
