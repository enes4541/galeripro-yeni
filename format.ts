/**
 * Geçici yerel SHA-256 şifre hashleme (yalnızca Supabase Auth öncesi demo katmanı için).
 * Gerçek SaaS sürümünde şifre doğrulama tamamen Supabase Auth tarafından yürütülecektir.
 */
export async function hashPassword(str: string): Promise<string> {
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const buf = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode('gp_salt_' + str)
      );
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback aşağıda çalışır
  }
  let h = 2166136261;
  const s = 'gp_salt_' + str;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'fb_' + (h >>> 0).toString(16);
}

export function genId(prefix: string): string {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

export function formatTRY(num: number | string | null | undefined): string {
  const n = Number(num) || 0;
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0
  }).format(n);
}

export function formatNum(num: number | string | null | undefined): string {
  return new Intl.NumberFormat('tr-TR').format(Number(num) || 0);
}

export function formatDate(dStr: string | null | undefined): string {
  if (!dStr) return '-';
  const parts = dStr.split('-');
  if (parts.length !== 3) return dStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

export function todayISO(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 10);
}

export function getInitials(fullName: string | undefined): string {
  if (!fullName) return 'GP';
  return fullName
    .split(' ')
    .filter(Boolean)
    .map((x) => x[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
