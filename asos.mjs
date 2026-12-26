// Sayt uchun kichik asos: element yasash, til, so'rov, oyna, qoralama
import { imlo, TILLAR } from './umumiy/vosita.mjs';
const DS = document.documentElement.dataset;
// asos: sayt ichki papkada tursa (masalan /botxona); korgazma: server yo'q, faqat yig'ib ko'rish
export const H = { til: 'uz', men: null, seans: null, asos: DS.asos || '', korgazma: 'korgazma' in DS, toliq: DS.korgazma || '' };
try { H.til = localStorage.til || 'uz'; } catch { } if (!TILLAR.includes(H.til)) H.til = 'uz';
export const L = (uz, ru, en) => imlo({ uz, ru, en }[H.til], H.til);
export const LA = a => L(...a);
export function h(tur, x, ...b) {
  const [t, ...s] = tur.split('.'), e = document.createElement(t || 'div'); if (s.length) e.className = s.join(' ');
  if (x && (typeof x !== 'object' || x instanceof Node || Array.isArray(x))) { b.unshift(x); x = null; }
  for (const k in x || {}) { let v = x[k]; if (H.asos && (k === 'href' || k === 'src') && /^\/(?!\/)/.test(v)) v = H.asos + v; if (v === null || v === undefined || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v; else if (k in e && !['list', 'form', 'type'].includes(k) && typeof v !== 'string') e[k] = v; else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...b.flat(9).filter(v => v !== null && v !== undefined && v !== false).map(v => v instanceof Node ? v : String(v))); return e;
}
export const almash = (e, ...b) => { e.replaceChildren(...b.flat(9).filter(Boolean)); return e; };
const XATO = {
  username_shakl: ["Faqat lotin harflari, son va _ bo'lsin. Harf bilan boshlansin, eng ko'pi 32 ta belgi.", "Только латинские буквы, цифры и _. Первая - буква, всего до 32 символов.", "Use only Latin letters, digits and _. Start with a letter, 32 characters at most."],
  korgazma: ["Bu ko'rgazma nusxasi. Bu bo'lim faqat to'liq Botxonada ishlaydi.", "Это демо-версия. Этот раздел работает только в полной Botxona.", "This is a demo. This part only works in the full Botxona."],
  aloqa: ["Telegram bilan aloqa yo'q. Internetni tekshirib, qayta urinib ko'ring.", "Нет связи с Telegram. Проверьте интернет и попробуйте ещё раз.", "Can't reach Telegram. Check your internet and try again."],
  tarmoq: ["Aloqa uzildi. Yozganlaringiz joyida, qayta urinib ko'ring.", "Связь прервалась. Всё введённое сохранено, попробуйте ещё раз.", "Connection lost. Your work is safe, try again."],
  token_shakl: ["Bu token emas. BotFather xabaridagi uzun qatorni to'liq nusxalang.", "Это не токен. Скопируйте длинную строку из сообщения BotFather целиком.", "That's not a token. Copy the whole long line from BotFather's message."],
  token_xato: ["Telegram bu tokenni tanimadi. BotFather'dan qaytadan nusxalang.", "Telegram не узнал этот токен. Скопируйте его у BotFather заново.", "Telegram doesn't recognise this token. Copy it again from BotFather."],
  token_band: ["Bu token boshqa botda ishlatilyapti. Yangi bot oching.", "Этот токен уже используется. Создайте нового бота.", "This token is already in use. Create a new bot."],
  tarif_bot: ["Bepul tarifda bitta bot ishlaydi. Ikkinchisi uchun pullik tarif kerak.", "На бесплатном тарифе работает один бот. Для второго нужен платный.", "The free plan runs one bot. You need the paid plan for a second."],
  toliq_emas: ["Bot hali to'liq emas. Bo'sh qolgan joylarni to'ldiring.", "Бот ещё не готов. Заполните пустые места.", "The bot isn't complete yet. Fill in the empty parts."],
  kanal: ["Bot kanalga ulanmagan. Botda bo'limni ochib, \"Kanalni ulash\"ni bosing.", "Бот не подключён к каналу. Откройте раздел в боте и нажмите «Подключить канал».", "The bot isn't connected to a channel. Open the section in the bot and tap Connect a channel."],
  hal: ["Buni boshqa odam hal qilib bo'libdi.", "Это уже обработал другой человек.", "Someone else has already handled this."],
  ishlamayapti: ["Bot hozir ishlamayapti. Avval uni yoqing.", "Бот сейчас не работает. Сначала включите его.", "The bot isn't running. Turn it on first."],
  yetmadi: ["Yetib bormadi: odam botni to'xtatgan.", "Не доставлено: человек остановил бота.", "Not delivered: the person has stopped the bot."],
  ulanmagan: ["Avval botingizni ochib /start bosing.", "Сначала откройте своего бота и нажмите /start.", "First open your bot and press /start."],
  ketmoqda: ["Oldingi xabar hali ketyapti. Tugashini kuting.", "Предыдущая рассылка ещё идёт. Дождитесь окончания.", "The previous message is still sending. Please wait."],
  taqiq: ["Bunday bot yarata olmaymiz.", "Такого бота создать не можем.", "We can't create this bot."], taqiq_xabar: ["Bunday xabar yubora olmaymiz.", "Такое сообщение отправить не можем.", "We can't send this message."], taqiq_kop: ["Hozircha bot yarata olmaysiz. 24 soatdan keyin urinib ko'ring.", "Пока создавать ботов нельзя. Попробуйте через 24 часа.", "You can't create bots right now. Try again in 24 hours."],
  kop: ["Juda tez-tez urindingiz. Birozdan keyin davom eting.", "Слишком много попыток. Подождите немного.", "Too many attempts. Wait a little."], katta: ["Rasmlar juda katta. Bir nechtasini olib, qayta urinib ko'ring.", "Слишком большие фото. Уберите несколько и попробуйте снова.", "The photos are too large. Remove a few and try again."],
  kiring: ["Qaytadan kiring.", "Войдите заново.", "Please sign in again."], ruxsat: ["Bunga ruxsatingiz yo'q.", "У вас нет доступа.", "You don't have access."], blok: ["Bu hisob yoki bot bloklangan.", "Аккаунт или бот заблокирован.", "This account or bot is blocked."], yoq: ["Topilmadi.", "Не найдено.", "Not found."],
  kirish_bekor: ["Kirish bekor qilindi.", "Вход отменён.", "Sign-in was cancelled."], kirish_rad: ["Telegram kirishni tasdiqlamadi. Qaytadan bosing.", "Telegram не подтвердил вход. Попробуйте ещё раз.", "Telegram didn't confirm the sign-in. Please try again."], kir_sir: ["Bu Client Secret emas. BotFather'da Client ID tagidagi ikkinchi qatorni nusxalang.", "Это не Client Secret. Скопируйте в BotFather вторую строку, под Client ID.", "That's not the Client Secret. In BotFather, copy the second line, below the Client ID."], kir_id: ["Client ID faqat raqamlardan iborat.", "Client ID состоит только из цифр.", "The Client ID contains digits only."],
  ai_kalit: ["AI xizmati bu kalitni tanimadi. Uni to'liq nusxalab, qayta qo'ying.", "Сервис ИИ не принял этот ключ. Скопируйте его целиком и вставьте ещё раз.", "The AI service didn't accept this key. Copy the whole key and paste it again."], ai_aloqa: ["AI xizmati javob bermadi. Birozdan keyin qayta urining.", "Сервис ИИ не ответил. Попробуйте чуть позже.", "The AI service didn't respond. Try again shortly."],
  kutmoqda: ["Oldingi chekingiz hali tekshirilmoqda.", "Предыдущий чек ещё проверяется.", "Your previous receipt is still being checked."], karta: ["Karta raqami 16 ta son bo'lishi kerak.", "Номер карты должен содержать 16 цифр.", "The card number must have 16 digits."], url: ["Manzil https:// bilan boshlansin.", "Адрес должен начинаться с https://", "The address must start with https://"], platforma: ["Telegram orqali kirish hali sozlanmagan.", "Вход через Telegram ещё не настроен.", "Telegram sign-in isn't set up yet."], eskirgan: ["Vaqt o'tib ketdi. Qaytadan bosing.", "Время вышло. Нажмите ещё раз.", "Time's up. Please try again."],
};
export const xatoMatn = k => LA(XATO[k] || ["Nimadir xato ketdi. Qayta urinib ko'ring.", "Что-то пошло не так. Попробуйте ещё раз.", "Something went wrong. Please try again."]);
export async function api(m, y, b, { jim, kut = 30000 } = {}) {
  if (H.korgazma) { if (!jim) xabar(xatoMatn('korgazma'), 5000); throw Object.assign(new Error('korgazma'), { k: 'korgazma' }); }
  let r, j; try { r = await fetch(y, { method: m, headers: { ...(m === 'GET' ? {} : { 'content-type': 'application/json' }), ...(H.seans ? { 'x-seans': H.seans } : {}) }, body: m === 'GET' ? undefined : JSON.stringify(b || {}), signal: AbortSignal.timeout(kut) }); j = await r.json(); } catch { j = { xato: 'tarmoq' }; }
  if (j.xato) { if (!jim) xabar(xatoMatn(j.xato), 5000); throw Object.assign(new Error(j.xato), { k: j.xato }); } return j;
}
export async function rasmOl(y) { const r = await fetch(y, { headers: H.seans ? { 'x-seans': H.seans } : {} }); if (!r.ok) throw 0; return URL.createObjectURL(await r.blob()); }
let xt; export function xabar(s, ms = 2600) { const e = document.getElementById('xabarcha'); e.textContent = s; e.className = 'k0'; clearTimeout(xt); xt = setTimeout(() => e.className = '', ms); }
export function oyna(nom, ich, amal) { const d = h('dialog', { 'aria-label': nom, onclose: () => d.remove() }, h('h2', nom), ich, h('div.amal', amal ? amal(() => d.close()) : h('button.t', { onclick: () => d.close() }, L("Yopish", "Закрыть", "Close")))); document.body.append(d); d.showModal(); return d; }
export const sora = (nom, matn, ha, xavf) => new Promise(ok => { let j = false; const d = oyna(nom, h('p', matn), yop => [h('button.t.' + (xavf ? 'qizil' : 'asos'), { onclick: () => { j = true; yop(); } }, ha), h('button.t', { onclick: yop }, L("Yo'q", "Нет", "No"))]); d.addEventListener('close', () => ok(j)); });
export const tugma = (nom, f, sinf = '') => { const b = h('button.t' + sinf, { type: 'button', onclick: async () => { if (b.disabled) return; b.disabled = true; b.classList.add('band'); try { await f(b); } catch (e) { if (!e.k) { console.error(e); xabar(xatoMatn()); } } finally { b.disabled = false; b.classList.remove('band'); } } }, nom); return b; };
export const nusxa = async s => { try { await navigator.clipboard.writeText(s); xabar(L("Nusxalandi", "Скопировано", "Copied")); } catch { oyna(L("Nusxalang", "Скопируйте", "Copy this"), h('input.k', { value: s, readonly: true, onfocus: e => e.target.select() })); } };
// Qoralama IndexedDB da: rasm bilan ham sig'adi
const ib = () => new Promise((ok, no) => { const r = indexedDB.open('botxona', 1); r.onupgradeneeded = () => r.result.createObjectStore('q'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let zax = null; const amal = async (m, f) => { const d = await ib(); return new Promise((ok, no) => { const t = d.transaction('q', m), r = f(t.objectStore('q')); t.oncomplete = () => { d.close(); ok(r?.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }); };
export const qoralama = { ol: async () => { try { return await amal('readonly', s => s.get('bot')) || null; } catch { return zax; } }, qoy: async v => { zax = v; try { await amal('readwrite', s => s.put(v, 'bot')); return true; } catch { return false; } }, och: async () => { zax = null; try { await amal('readwrite', s => s.delete('bot')); } catch { } } };
export async function rasmTanla(tomon = 800) {
  const f = await new Promise(ok => { const i = h('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: () => { ok(i.files[0]); i.remove(); }, oncancel: () => { ok(null); i.remove(); } }); document.body.append(i); i.click(); }); if (!f) return null;
  try { const b = await createImageBitmap(f), k = Math.min(1, tomon / Math.max(b.width, b.height)), c = h('canvas', { width: Math.round(b.width * k), height: Math.round(b.height * k) }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.8); } catch { xabar(L("Bu rasm ochilmadi. JPG yoki PNG tanlang.", "Не удалось открыть фото. Выберите JPG или PNG.", "Couldn't open this image. Choose a JPG or PNG.")); return null; }
}
export const vaqt = ms => new Date(ms).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
