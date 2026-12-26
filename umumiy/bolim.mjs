// Umumiy bo'limlar: test, hisoblagich, eslatma, ro'yxat, AI suhbat va boshqalar. Istalgan bot shulardan yig'iladi.
// Bu faqat ma'lumot: bot hech qachon begona kod ishlatmaydi. S - dvigateldagi suhbat
import { esc, kes, kun, kunBoshi, soat, tanla, yangiId, pul } from './vosita.mjs';
import { taqiqTop } from './taqiq.mjs';
export const BOLIM = {
  matn: ["Ma'lumot sahifasi", "Страница с информацией", "Info page"], test: ["Test, viktorina", "Тест, викторина", "Quiz"], hisob: ["Hisoblagich", "Калькулятор", "Calculator"], tasodif: ["Tasodifiy tanlov", "Случайный выбор", "Random pick"],
  royxat: ["Shaxsiy ro'yxat", "Личный список", "Personal list"], eslatma: ["Eslatma", "Напоминания", "Reminders"], ai: ["AI yordamchi", "ИИ-помощник", "AI assistant"], obhavo: ["Ob-havo", "Погода", "Weather"], valyuta: ["Valyuta kursi", "Курс валют", "Exchange rates"],
  sorov: ["Ovoz berish", "Голосование", "Poll"], konkurs: ["Konkurs", "Конкурс", "Giveaway"],
};
export const SHAHARLAR = [["Toshkent", 41.31, 69.28], ["Samarqand", 39.65, 66.96], ["Buxoro", 39.77, 64.42], ["Andijon", 40.78, 72.34], ["Farg'ona", 40.39, 71.78], ["Namangan", 41, 71.67], ["Qarshi", 38.86, 65.79], ["Termiz", 37.22, 67.28], ["Urganch", 41.55, 60.63], ["Nukus", 42.46, 59.6], ["Navoiy", 40.1, 65.37], ["Jizzax", 40.12, 67.84], ["Guliston", 40.49, 68.78]];

// ---------- formula: faqat son, a-h harflari, + - * / ^ ( ) va bir nechta funksiya ----------
const FN = { min: Math.min, max: Math.max, round: Math.round, floor: Math.floor, ceil: Math.ceil, sqrt: Math.sqrt, abs: Math.abs };
export function hisobla(f, q = {}) {
  const t = String(f).slice(0, 200).toLowerCase().replace(/×/g, '*').replace(/÷/g, '/').match(/\d+(?:\.\d+)?|[a-z]+|[-+*/^(),]|\S/g) || []; let i = 0, chuq = 0;
  const ol = x => { if (t[i] !== x) throw new Error('formula'); i++; }, son = v => { if (!Number.isFinite(v)) throw new Error('hisob'); return v; };
  const qosh = () => { if (++chuq > 40) throw new Error('chuqur'); let a = kop(); while (t[i] === '+' || t[i] === '-') a = t[i++] === '+' ? a + kop() : a - kop(); chuq--; return son(a); };
  const kop = () => { let a = bir(); while (t[i] === '*' || t[i] === '/') a = t[i++] === '*' ? a * bir() : a / bir(); return son(a); };
  const bir = () => { if (t[i] === '-') { i++; if (++chuq > 40) throw new Error('chuqur'); const v = -bir(); chuq--; return v; } const a = asos(); if (t[i] === '^') { i++; if (++chuq > 40) throw new Error('chuqur'); const v = son(a ** bir()); chuq--; return v; } return a; };
  const asos = () => { const x = t[i++]; if (x === '(') { const v = qosh(); ol(')'); return v; } if (/^\d/.test(x || '')) return +x; if (Object.hasOwn(FN, x || '')) { ol('('); const a = [qosh()]; while (t[i] === ',') { i++; a.push(qosh()); } ol(')'); return son(FN[x](...a)); } if (/^[a-h]$/.test(x || '') && Object.hasOwn(q, x)) return q[x]; throw new Error('formula'); };
  const v = qosh(); if (i !== t.length) throw new Error('formula'); return v;
}
const sonYoz = v => (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 100) / 100).toString().replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ' ');
const sonOqi = s => { const m = String(s).toLowerCase().replace(/\s/g, '').replace(',', '.').match(/^(-?\d{1,13}(?:\.\d{1,6})?)(ming|тыс|mln|млн)?\D{0,6}$/); return m ? +m[1] * (/ming|тыс/.test(m[2] || '') ? 1e3 : m[2] ? 1e6 : 1) : null; };

// ---------- tozalash ----------
const str = (v, n) => kes(typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim() : '', n), ryx = (v, n, f) => (Array.isArray(v) ? v : []).slice(0, n).map(f).filter(Boolean);
export function bolimTozala(x, bor = new Set()) {
  if (!x || typeof x !== 'object' || !Object.hasOwn(BOLIM, x.tur)) return null; let id = /^[a-z0-9]{1,12}$/.test(x.id) ? x.id : yangiId(); while (bor.has(id)) id = yangiId(); bor.add(id);
  const b = { id, tur: x.tur, nom: str(x.nom, 40) || BOLIM[x.tur][0], matn: str(x.matn, 1500), ...(x.namuna ? { namuna: true } : {}) };
  if (x.tur === 'matn') b.ichki = ryx(x.ichki, 30, y => { const nom = str(y?.nom, 60), matn = str(y?.matn, 1500); return nom && matn && { nom, matn }; });
  if (x.tur === 'test') b.savollar = ryx(x.savollar, 60, y => { const s = str(y?.s, 300), v0 = ryx(y?.v, 6, z => str(z, 80)), t = Math.round(+y?.t); return s && v0.length > 1 && t >= 0 && t < v0.length && { s, v: v0, t }; });
  if (x.tur === 'hisob') { b.maydonlar = ryx(x.maydonlar, 8, y => str(y, 150)); const q = Object.fromEntries(b.maydonlar.map((_, i) => ['abcdefgh'[i], 2.5 + i])); b.natijalar = ryx(x.natijalar, 5, y => { const nom = str(y?.nom, 80), f = str(y?.f, 200), birlik = str(y?.birlik, 15); if (!nom || !f) return null; try { hisobla(f, q); } catch (e) { if (e.message !== 'hisob') return null; } return { nom, f, birlik }; }); }
  if (x.tur === 'tasodif') b.royxat = ryx(x.royxat, 200, y => str(y, 700));
  if (x.tur === 'royxat') b.sonli = !!x.sonli;
  if (x.tur === 'ai') b.vazifa = str(x.vazifa, 1200);
  if (x.tur === 'sorov') b.variantlar = ryx(x.variantlar, 10, y => str(y, 60));
  if (x.tur === 'konkurs') b.gacha = /^\d{4}-\d\d-\d\d$/.test(x.gacha) ? x.gacha : '';
  return b;
}
export const bolimKam = b => ({ matn: !b.matn && !b.ichki?.length, test: !b.savollar?.length, hisob: !b.maydonlar?.length || !b.natijalar?.length, tasodif: !b.royxat?.length, ai: !b.vazifa, sorov: !b.matn || (b.variantlar?.length || 0) < 2, konkurs: !b.matn })[b.tur] || false;

// ---------- AI bo'lmaganda ham g'oyadan bo'lim topish ----------
const KAL = [['test', /test|viktorin|quiz|тест|викторин/i], ['hisob', /hisobla|kalkulyator|foiz|kalori|калькул|рассч|расч[её]т|calculat/i], ['eslatma', /eslat|напомин|напомн|remind/i], ['royxat', /ro'yxat\S* (yurit|tuz|saqla)|yozib (bor|yur)|вести (список|уч[её]т)|xarajat|vazifa|kundalik|rejalar|odatlar|расход|список дел|задач|to-?do|expense|habit|дневник/i], ['tasodif', /tasodif|motivats|iqtibos|hikmat|maqol|latifa|fakt|цитат|мотивац|анекдот|случайн|random|quote|joke/i], ['ai', /sun'iy|(?<!\p{L})(ai|ии)(?!\p{L})|chatgpt|gpt|нейро|tarjim|перевод|translat|insho|matn yoz|suhbatdosh/iu], ['obhavo', /ob-?havo|погод|weather/i], ['valyuta', /valyuta|dollar|валют|exchange rate|currency/i], ['sorov', /ovoz ber|so'rovnoma|голосов|опрос|poll\b|vote/i], ['konkurs', /konkurs|sovrin|yutuq o'yin|конкурс|розыгрыш|giveaway/i], ['matn', /qo'llanma|ma'lumotnoma|retsept|sayohat|справочник|рецепт|guide|recipe|yo'riqnoma/i]];
export const bolimTurlari = s => KAL.filter(([, r]) => r.test(String(s).replace(/[‘’ʻʼ`]/g, "'"))).map(x => x[0]);
export function bolimNamuna(tur, til = 'uz') {
  const t = (...a) => tanla(a, til), b = { id: yangiId(), tur, nom: tanla(BOLIM[tur], til), matn: '', ...(['royxat', 'eslatma', 'obhavo', 'valyuta'].includes(tur) ? {} : { namuna: true }) };
  return bolimTozala({ ...b, ...({
    matn: { matn: t("Shu yerga asosiy ma'lumotni yozing.", "Напишите здесь основную информацию.", "Write the main information here.") },
    test: { matn: t("Bilimingizni sinab ko'ring!", "Проверьте свои знания!", "Test your knowledge!"), savollar: [{ s: t("O'zbekiston poytaxti qaysi shahar?", "Столица Узбекистана?", "What is the capital of Uzbekistan?"), v: [t("Toshkent", "Ташкент", "Tashkent"), t("Samarqand", "Самарканд", "Samarkand"), t("Buxoro", "Бухара", "Bukhara")], t: 0 }, { s: '7 × 8 = ?', v: ['54', '56', '64'], t: 1 }] },
    hisob: { matn: t("Foizni hisoblab beraman.", "Посчитаю процент.", "I'll work out a percentage."), maydonlar: [t("Summa qancha?", "Какая сумма?", "What is the amount?"), t("Necha foiz?", "Сколько процентов?", "What percentage?")], natijalar: [{ nom: t("Foizi", "Процент", "Percentage"), f: 'a*b/100' }, { nom: t("Jami", "Всего", "Total"), f: 'a+a*b/100' }] },
    tasodif: { royxat: [t("Birinchi qadam eng qiyini. Uni bugun qo'ying.", "Первый шаг самый трудный. Сделайте его сегодня.", "The first step is the hardest. Take it today."), t("Ozdan boshlang, lekin har kuni.", "Начните с малого, но каждый день.", "Start small, but do it every day.")] },
    royxat: { matn: t("Yozganingizni saqlab boraman.", "Сохраню всё, что напишете.", "I'll keep everything you write.") }, eslatma: { matn: t("Nimani eslatay?", "О чём напомнить?", "What should I remind you about?") },
    ai: { matn: t("Savolingizni yozing.", "Напишите вопрос.", "Type your question."), vazifa: t("Foydalanuvchining savollariga qisqa, aniq va xushmuomala javob ber.", "Отвечай на вопросы кратко, точно и вежливо.", "Answer questions briefly, accurately and politely.") },
    sorov: { matn: t("Qaysi biri sizga yoqadi?", "Что вам нравится больше?", "Which do you prefer?"), variantlar: [t("Birinchisi", "Первое", "The first"), t("Ikkinchisi", "Второе", "The second")] },
    konkurs: { matn: t("Qatnashing va do'stlaringizni taklif qiling.", "Участвуйте и приглашайте друзей.", "Join in and invite your friends.") },
  })[tur] });
}

// ---------- botdagi ishi ----------
const topB = (S, id) => S.cfg.qismlar.includes('bolimlar') && (S.cfg.bolimlar || []).find(b => b.id === id), mb = (S, id) => { const m = S.u.mb ||= {}; return Object.hasOwn(m, id) ? m[id] : null; };
const T = (text, d) => ({ text: kes(text, 60), callback_data: d }), bosh = b => `<b>${esc(b.nom)}</b>${b.matn ? '\n' + esc(b.matn) : ''}`;
export function bolimMenyu(S) { const q = []; let j = null; for (const b of S.cfg.bolimlar || []) { const t = T(b.nom, 'z:' + b.id); if ([...b.nom].length <= 17 && j) { j.push(t); j = null; } else { const r = [t]; q.push(r); j = [...b.nom].length <= 17 ? r : null; } } return q; }
const testSavol = (S, b, i, n, oldin = '') => { const s = b.savollar[i]; return S.ekran(`${oldin}<b>${i + 1}/${b.savollar.length}</b>\n${esc(s.s)}`, [...s.v.map((v, k) => [T(v, `zt:${b.id}:${i}:${k}:${n}`)]), S.orqa]); };
async function royxatKor(S, b) { const q = (mb(S, b.id) || []), jami = q.reduce((a, x) => a + (x.n || 0), 0); return S.ekran(`${bosh(b)}\n\n${q.length ? q.slice(-20).map((x, i) => `${Math.max(0, q.length - 20) + i + 1}. ${esc(kes(x.s, 120))}`).join('\n') : S.t('z_bosh')}${b.sonli && q.length ? `\n\n<b>${S.t('z_jami')}: ${pul(jami, S.til)}</b>` : ''}`, [[S.tug('z_qosh', 'zq:' + b.id), ...(q.length ? [S.tug('z_ochir', 'zx:' + b.id)] : [])], S.orqa]); }
async function eslKor(S, b) { const q = await S.o.eslRoyxat(S.u.id); return S.ekran(`${bosh(b)}\n\n${q.length ? q.map(x => `${x.har ? '🔁' : '⏰'} ${x.har ? S.t('z_harkun') : esc(kun(x.a).slice(5).split('-').reverse().join('.'))} ${soat(x.a)} · ${esc(kes(x.matn, 60))}`).join('\n') : S.t('z_eslyoq')}`, [[S.tug('z_qosh', 'zq:' + b.id)], ...q.slice(0, 10).map(x => [T('✖ ' + x.matn, `zo:${b.id}:${x.id}`)]), S.orqa]); }
const sorovMatn = async (S, b) => { const n = await Promise.all(b.variantlar.map((_, i) => S.o.ishlatilgan(`sv:${b.id}:${i}`))), j = n.reduce((a, x) => a + x, 0) || 1; return S.ekran(`${bosh(b)}\n\n${b.variantlar.map((v, i) => `${esc(v)}: <b>${Math.round(n[i] * 100 / j)}%</b> (${n[i]})`).join('\n')}`, [S.orqa]); };
async function konkursKor(S, b) {
  const k = `kn:${b.id}:`, n = await S.o.ishlatilgan(k + S.u.id), tugadi = b.gacha && kun(S.hozir) > b.gacha, ega = await S.o.rol(S.u.id) === 'ega', jami = (await S.o.sanoqlar(k)).length;
  const t = `${bosh(b)}${b.gacha ? '\n' + S.t('z_gacha', { s: b.gacha.split('-').reverse().join('.') }) : ''}\n${S.t('z_qatnash', { n: jami })}${n ? `\n\n${S.t('z_siz', { n: n - 1 })}${S.ctx.username ? `\nhttps://t.me/${S.ctx.username}?start=k_${b.id}_${S.u.id}` : ''}` : ''}${tugadi ? '\n\n' + S.t('z_tugadi') : ''}`;
  return S.ekran(t, [...(!n && !tugadi ? [[S.tug('z_kir', 'zk:' + b.id)]] : []), ...(ega && jami ? [[S.tug('z_golib', 'zg:' + b.id)]] : []), S.orqa]);
}
const VAQT = { m10: 6e5, s1: 36e5, s3: 108e5 };
async function eslSaqla(S, b, a, har) {
  const m = S.u.holat?.j; S.holat(null); if (!m) return eslKor(S, b); if ((await S.o.eslRoyxat(S.u.id)).length >= 20) return S.yubor(S.t('z_kop'), [S.orqa]);
  await S.o.eslQosh({ odam: S.u.id, a, har: har ? 1 : 0, matn: m }); return S.ekran(S.t('z_eslok', { s: `${har ? S.t('z_harkun') : kun(a).slice(5).split('-').reverse().join('.')} ${soat(a)}` }), [[T(b.nom, 'z:' + b.id)], S.orqa]);
}
const soatga = (S, h, m, ertaga) => { const k = kun(S.hozir + (ertaga ? 864e5 : 0)); let a = kunBoshi(k) + (h * 60 + m) * 6e4; return a <= S.hozir ? a + 864e5 : a; };
export async function bolimBos(S, d) {
  const [k, id, x, y, w] = d.split(':'), b = topB(S, id); if (!b || bolimKam(b)) return S.eski();
  if (k === 'z') switch (b.tur) {
    case 'matn': return S.ekran(bosh(b), [...(b.ichki || []).map((q, i) => [T(q.nom, `zi:${b.id}:${i}`)]), S.orqa]);
    case 'test': return S.ekran(`${bosh(b)}\n\n${S.t('z_nsavol', { n: b.savollar.length })}`, [[S.tug('z_boshla', `zb:${b.id}`)], S.orqa]);
    case 'hisob': S.holat('z', { b: b.id, q: [] }); return S.ekran(`${bosh(b)}\n\n${esc(b.maydonlar[0])}`, [S.orqa]);
    case 'tasodif': return S.ekran(`${b.matn ? esc(b.matn) + '\n\n' : ''}${esc(b.royxat[Math.floor(Math.random() * b.royxat.length)])}`, [[S.tug('z_yana', 'z:' + b.id)], S.orqa]);
    case 'royxat': return royxatKor(S, b);
    case 'eslatma': return eslKor(S, b);
    case 'ai': S.holat('z', { b: b.id, t: [] }); return S.ekran(`${bosh(b)}\n\n${S.t('z_ai')}`, [S.orqa]);
    case 'obhavo': return S.ekran(`${bosh(b)}\n\n${S.t('z_shahar')}`, [...SHAHARLAR.reduce((a, s, i) => { i % 2 ? a.at(-1).push(T(s[0], `zi:${b.id}:${i}`)) : a.push([T(s[0], `zi:${b.id}:${i}`)]); return a; }, []), S.orqa]);
    case 'valyuta': return S.ekran(`${bosh(b)}\n\n${await xizmat(S, 'valyuta')}`, [S.orqa]);
    case 'sorov': return mb(S, b.id) !== null ? sorovMatn(S, b) : S.ekran(bosh(b), [...b.variantlar.map((v, i) => [T(v, `zs:${b.id}:${i}`)]), S.orqa]);
    case 'konkurs': return konkursKor(S, b);
  }
  if (k === 'zi' && b.tur === 'matn' && b.ichki[+x]) return S.ekran(`<b>${esc(b.ichki[+x].nom)}</b>\n${esc(b.ichki[+x].matn)}`, [[S.tug('b_orqaga', 'z:' + b.id)], S.orqa]);
  if (k === 'zi' && b.tur === 'obhavo' && SHAHARLAR[+x]) return S.ekran(`<b>${esc(SHAHARLAR[+x][0])}</b>\n${await xizmat(S, 'obhavo', +x)}`, [[S.tug('b_orqaga', 'z:' + b.id)], S.orqa]);
  if (k === 'zb' && b.tur === 'test') return testSavol(S, b, 0, 0);
  if (k === 'zt' && b.tur === 'test') { const s = b.savollar[+x]; if (!s || !s.v[+y]) return S.eski(); const ok = +y === s.t, n = Math.min(+x, Math.max(0, +w || 0)) + (ok ? 1 : 0), izoh = ok ? S.t('z_togri') : S.t('z_xato', { s: s.v[s.t] }); if (b.savollar[+x + 1]) return testSavol(S, b, +x + 1, n, izoh + '\n\n'); return S.ekran(`${izoh}\n\n<b>${S.t('z_natija', { a: n, b: b.savollar.length })}</b>`, [[S.tug('z_qayta', 'zb:' + b.id)], S.orqa]); }
  if (k === 'zs' && b.tur === 'sorov' && b.variantlar[+x]) { if (mb(S, b.id) === null) { S.u.mb[b.id] = +x; await S.o.sanaQosh(`sv:${b.id}:${+x}`); } return sorovMatn(S, b); }
  if (k === 'zq' && (b.tur === 'royxat' || b.tur === 'eslatma')) { S.holat('z', { b: b.id }); return S.ekran(S.t(b.tur === 'royxat' ? (b.sonli ? 'z_yozson' : 'z_yoz') : 'z_nima'), [[S.tug('b_orqaga', 'z:' + b.id)]]); }
  if (k === 'zx' && b.tur === 'royxat') { const q = mb(S, b.id) || []; if (x !== undefined) { const i = q.findIndex(z => z.id === x); if (i >= 0) q.splice(i, 1); return royxatKor(S, b); } return S.ekran(S.t('z_qaysi'), [...q.slice(-20).map(z => [T('✖ ' + z.s, `zx:${b.id}:${z.id}`)]), [S.tug('b_orqaga', 'z:' + b.id)]]); }
  if (k === 'zo' && b.tur === 'eslatma') { await S.o.eslOchir(+x, S.u.id); return eslKor(S, b); }
  if (k === 'ze' && b.tur === 'eslatma') return VAQT[x] ? eslSaqla(S, b, S.hozir + VAQT[x]) : x === 'e9' ? eslSaqla(S, b, soatga(S, 9, 0, true)) : eslSaqla(S, b, soatga(S, x === 'h20' ? 20 : 9, 0), true);
  if (k === 'zk' && b.tur === 'konkurs') { if (!(b.gacha && kun(S.hozir) > b.gacha) && !await S.o.ishlatilgan(`kn:${b.id}:${S.u.id}`)) await S.o.sanaQosh(`kn:${b.id}:${S.u.id}`); return konkursKor(S, b); }
  if (k === 'zg' && b.tur === 'konkurs' && await S.o.rol(S.u.id) === 'ega') { const q = await S.o.sanoqlar(`kn:${b.id}:`); if (!q.length) return konkursKor(S, b); const g = q[Math.floor(Math.random() * q.length)], u = await S.o.odam(+g.k.split(':')[2]); return S.ekran(S.t('z_golibi', { s: (u?.ism || '?') + (u?.username ? ' @' + u.username : ''), n: g.n - 1 }), [[S.tug('z_yanagolib', 'zg:' + b.id)], S.orqa]); }
  return S.eski();
}
async function xizmat(S, tur, x) { if (!S.ctx.malumot) return S.t('z_namuna'); try { return await S.ctx.malumot(tur, x, S.til); } catch { return S.t('z_uzildi'); } }
export async function bolimYoz(S, s) {
  const h = S.u.holat, b = topB(S, h.b); if (!b) return S.menyu(); if (!s) return S.yubor(S.t('z_matnyoz'), [S.orqa]);
  if (b.tur === 'hisob') {
    const n = sonOqi(s); if (n === null) return S.yubor(S.t('maydon_raqam'), [S.orqa]); h.q.push(n); h.vaqt = S.hozir; if (h.q.length < b.maydonlar.length) return S.yubor(esc(b.maydonlar[h.q.length]), [S.orqa]);
    const q = Object.fromEntries(h.q.map((v, i) => ['abcdefgh'[i], v])); S.holat(null); return S.yubor(b.natijalar.map(r => { let v; try { v = sonYoz(hisobla(r.f, q)) + (r.birlik ? ' ' + esc(r.birlik) : ''); } catch { v = S.t('z_hisobxato'); } return `${esc(r.nom)}: <b>${v}</b>`; }).join('\n'), [[S.tug('z_qayta', 'z:' + b.id)], S.orqa]);
  }
  if (b.tur === 'royxat') { const q = Array.isArray(mb(S, b.id)) ? mb(S, b.id) : (S.u.mb[b.id] = []); if (q.length >= 100) return S.yubor(S.t('z_kop'), [S.orqa]); const son = b.sonli ? s.match(/\d[\d ]*(?:[.,]\d+)?\s*(?:ming|тыс|mln|млн)?/i)?.[0] : null; q.push({ id: yangiId(), s: kes(s, 200), ...(son ? { n: sonOqi(son) || 0 } : {}) }); S.holat(null); return royxatKor(S, b); }
  if (b.tur === 'eslatma') {
    const v = h.j && s.match(/^\s*([01]?\d|2[0-3])[:.]([0-5]\d)\s*$/); if (v) return eslSaqla(S, b, soatga(S, +v[1], +v[2])); if (!h.j) h.j = kes(s, 200); h.vaqt = S.hozir;
    return S.yubor(S.t('z_qachon'), [[S.tug('z_m10', `ze:${b.id}:m10`), S.tug('z_s1', `ze:${b.id}:s1`), S.tug('z_s3', `ze:${b.id}:s3`)], [S.tug('z_e9', `ze:${b.id}:e9`)], [S.tug('z_h9', `ze:${b.id}:h9`), S.tug('z_h20', `ze:${b.id}:h20`)], S.orqa]);
  }
  if (b.tur === 'ai') {
    const k = taqiqTop(s); if (k) return S.yubor(S.t(k === 'ozjon' ? 'z_yordam' : 'z_taqiq'), [S.orqa]); if (!S.ctx.ai) return S.yubor(S.t('z_ainamuna'), [S.orqa]);
    await S.ctx.api('sendChatAction', { chat_id: S.u.id, action: 'typing' }).catch(() => { }); const j = await S.ctx.ai(b.vazifa, h.t || [], kes(s, 1000), S.u.id); if (!j?.javob) return S.yubor(S.t(j?.limit ? 'z_ailimit' : 'z_uzildi'), [S.orqa]);
    if (taqiqTop(j.javob)) return S.yubor(S.t('z_taqiq'), [S.orqa]); h.t = [...(h.t || []), kes(s, 400), kes(j.javob, 600)].slice(-6); h.vaqt = S.hozir; return S.yubor(esc(kes(j.javob, 3000)), [S.orqa]);
  }
  return S.menyu();
}
// Taklif havolasi bilan kelgan yangi odam taklif qilganga bitta ball beradi
export async function taklif(S, s) { const m = s.match(/^\/start k_([a-z0-9]{1,12})_(\d{1,15})$/); if (!m || !S.yangi || +m[2] === S.u.id) return; const b = topB(S, m[1]); if (b?.tur !== 'konkurs' || (b.gacha && kun(S.hozir) > b.gacha)) return; const k = `kn:${b.id}:${m[2]}`; if (await S.o.ishlatilgan(k)) await S.o.sanaQosh(k); }

// ---------- tahrir: har qatorda bitta narsa ----------
const qat = s => String(s).split('\n').map(x => x.trim()).filter(Boolean), bol = x => x.split('|').map(y => y.trim());
export const QATOR = {
  ichki: { yoz: b => (b.ichki || []).map(x => `${x.nom} | ${x.matn.replace(/\n/g, ' ')}`).join('\n'), oqi: s => qat(s).map(x => { const [nom, ...m] = bol(x); return { nom, matn: m.join(' | ') }; }) },
  savollar: { yoz: b => (b.savollar || []).map(x => [x.s, x.v[x.t], ...x.v.filter((_, i) => i !== x.t)].join(' | ')).join('\n'), oqi: s => qat(s).map((x, i) => { const [q, tog, ...v] = bol(x), t = (i * 7 + q.length) % (v.length + 1); return { s: q, v: tog ? [...v.slice(0, t), tog, ...v.slice(t)] : v, t }; }) },
  natijalar: { yoz: b => (b.natijalar || []).map(x => [x.nom, x.f, x.birlik].filter(Boolean).join(' | ')).join('\n'), oqi: s => qat(s).map(x => { const [nom, f, birlik] = bol(x); return { nom, f, birlik }; }) },
  ...Object.fromEntries(['maydonlar', 'royxat', 'variantlar'].map(k => [k, { yoz: b => (b[k] || []).map(x => x.replace(/\n/g, ' ')).join('\n'), oqi: qat }])),
};
