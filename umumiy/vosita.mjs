// Brauzer va server uchun umumiy kichik vositalar
export const TILLAR = ['uz', 'ru', 'en'];
export const imlo = (s, til) => til === 'uz' ? s.replace(/([oOgG])'/g, '$1‘').replace(/'/g, '’') : s.replace(/'/g, '’');
export const tanla = (arr, til) => imlo(arr[Math.max(0, TILLAR.indexOf(til))] ?? arr[0], til);
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const pul = (n, til = 'uz') => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ' + ({ uz: 'so‘m', ru: 'сум', en: 'UZS' }[til] || 'so‘m');
export const kes = (s, n) => { const a = [...String(s ?? '')]; return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join(''); };
export const yangiId = () => Math.random().toString(36).slice(2, 8);

// Vaqt: Toshkent, UTC+5, yozgi vaqt yo'q
const S = 5 * 3600e3;
export const kun = ms => new Date(ms + S).toISOString().slice(0, 10);
export const kunBoshi = k => Date.parse(k + 'T00:00:00Z') - S;
export const soat = ms => new Date(ms + S).toISOString().slice(11, 16);
export const haftaKuni = k => ((new Date(k + 'T00:00:00Z').getUTCDay() + 6) % 7) + 1; // 1 = dushanba
export const daq = hhmm => { const [a, b] = String(hhmm).split(':').map(Number); return a * 60 + (b || 0); };
const HK = { uz: ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'], ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] };
const OY = { uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
export const haftaNomi = (n, til) => HK[til][n - 1];
export const kunNomi = (k, til) => { const [, m, d] = k.split('-').map(Number); return `${HK[til][haftaKuni(k) - 1]}, ${d} ${OY[til][m - 1]}`; };

export function telefon(s) {
  let d = String(s || '').replace(/[^\d+]/g, '');
  const plus = d.startsWith('+'); d = d.replace(/\+/g, '');
  if (d.length === 9 && !plus) d = '998' + d;
  if (d.startsWith('998') ? d.length !== 12 : (d.length < 10 || d.length > 15)) return null;
  return '+' + d;
}
// "20 ming", "1,5 mln", "20 000 so'm", "35k" -> butun son
export function pulOqi(s) {
  const m = String(s || '').toLowerCase().replace(/\u00a0/g, ' ').match(/(\d[\d ]*(?:[.,]\d+)?)\s*(mln|million|млн|миллион|ming|минг|тыс|тысяч|k\b|к\b|thousand)?/);
  if (!m) return null;
  let raw = m[1].trim().replace(/ /g, '');
  const kop = m[2] ? (/^(mln|mil|млн|мил)/.test(m[2]) ? 1e6 : 1e3) : 1;
  if (kop === 1) raw = raw.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(/[.,]\d+$/, ''); else raw = raw.replace(',', '.');
  const n = Math.round(parseFloat(raw) * kop);
  return Number.isFinite(n) && n >= 0 && n <= 1e10 ? n : null;
}
