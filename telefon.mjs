// Jonli telefon: haqiqiy bot dvigateli, soxta Telegram. Ko'rgani bilan chiqqani bir xil.
import { h, L, almash } from './asos.mjs';
import { ishla } from './umumiy/dvigatel.mjs'; import { xotira } from './umumiy/xotira.mjs'; import { matn } from './umumiy/matn.mjs'; import { logoRasm, bannerRasm } from './logo.mjs';
const MIJOZ = 1, EGA = 900;
function namunaChek() { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 200); x.fillStyle = '#1B7A4D'; x.font = '700 26px sans-serif'; x.fillText(L("To'landi", "Оплачено", "Paid"), 24, 60); x.fillStyle = '#655E57'; x.font = '18px sans-serif'; x.fillText(L("Namuna chek", "Пример чека", "Sample receipt"), 24, 100); return c.toDataURL('image/jpeg', .8); }
export class Telefon {
  constructor(cfg, { tahrir, ega = true } = {}) {
    this.cfg = cfg; this.onTahrir = tahrir; this.kim = MIJOZ; this.uid = 0; this.navbat = Promise.resolve();
    this.nom = h('div'); this.bel = h('div.bel', { 'aria-hidden': 'true' }); this.lenta = h('div.lenta', { role: 'log', 'aria-label': L("Bot suhbati", "Чат с ботом", "Bot chat"), tabindex: 0 }); this.klav = h('div.klav', { hidden: true });
    this.kir = h('input', { 'aria-label': L("Botga xabar yozing", "Сообщение боту", "Message the bot"), placeholder: L("Xabar yozing", "Сообщение", "Message"), maxlength: 5000 });
    this.tM = h('button', { type: 'button', onclick: () => this.kimga(MIJOZ) }, L("Mijoz ko'radi", "Видит клиент", "Customer sees")); this.tE = h('button', { type: 'button', onclick: () => this.kimga(EGA) }, L("Siz ko'rasiz", "Видите вы", "You see"));
    this.el = h('div.tel', h('div.ekr', h('header', this.bel, this.nom, h('button.qayta', { type: 'button', title: L("Boshidan boshlash", "Начать заново", "Start over"), 'aria-label': L("Boshidan boshlash", "Начать заново", "Start over"), onclick: () => this.boshla() }, '↻')), ega && h('div.rol', this.tM, this.tE), this.lenta, this.klav,
      h('form.yozuv', { onsubmit: e => { e.preventDefault(); const s = this.kir.value.trim(); if (!s) return; this.kir.value = ''; this.ayt(s); } }, h('button', { type: 'button', title: L("Rasm yuborish (namuna)", "Отправить фото (пример)", "Send a photo (sample)"), 'aria-label': L("Rasm yuborish (namuna)", "Отправить фото (пример)", "Send a photo (sample)"), onclick: () => this.rasm() }, '📎'), this.kir, h('button', { 'aria-label': L("Yuborish", "Отправить", "Send") }, '➤'))));
    this.yangila();
  }
  yangila() { this.bezak().then(b => { this.bel.style.background = `center/cover url("${b.logo}")`; }); this.bel.textContent = ''; almash(this.nom, h('div.nom', this.cfg.nom || L("Botingiz", "Ваш бот", "Your bot")), h('small', L("bot", "бот", "bot"))); this.nom.style.minWidth = 0; }
  // Logo va salomlashuv rasmi faqat ko'rinishi o'zgarganda qayta chiziladi
  bezak() { const c = this.cfg, q = { nom: c.nom || L("Botingiz", "Ваш бот", "Your bot"), belgi: c.belgi, rang: c.rang, logo: c.logo, logoRasm: c.logoRasm, ishVaqti: c.ishVaqti, haqida: c.haqida }, k = JSON.stringify(q); if (this.bk !== k) { this.bk = k; this.bz = Promise.all([logoRasm(q), bannerRasm(q)]).then(([logo, banner]) => ({ logo, banner })).catch(() => ({ logo: '', banner: null })); } return this.bz; }
  tozala() { this.mid = 0; this.xab = new Map(); this.kb = { [MIJOZ]: null, [EGA]: null }; this.yangiEga = false; this.o = xotira({ hozir: Date.now, egaChat: EGA, rollar: { [EGA]: 'ega' } }); this.ctx = { cfg: { ...this.cfg, nom: this.cfg.nom || L("Botingiz", "Ваш бот", "Your bot") }, api: (m, p) => this.api(m, p), ombor: this.o, hozir: Date.now, tarif: {} }; }
  async api(m, p) {
    if (m === 'answerCallbackQuery') { if (p.text) this.bildir(p.text); return true; } if (m === 'deleteMessage') { this.xab.delete(p.message_id); return true; }
    const f = { text: p.text ?? p.caption, reply_markup: p.reply_markup, _tahrir: p._tahrir };
    if (m.startsWith('edit')) { const x = this.xab.get(p.message_id); if (!x) throw new Error('message not found'); return Object.assign(x, f); }
    if (p.reply_markup?.keyboard) this.kb[p.chat_id] = p.reply_markup.keyboard; if (p.reply_markup?.remove_keyboard) this.kb[p.chat_id] = null; if (p.chat_id === EGA && this.kim !== EGA) this.yangiEga = true;
    const x = { message_id: ++this.mid, chat: { id: p.chat_id, type: 'private' }, ...f, ...(p.photo ? { photo: [{ file_id: p.photo }] } : {}) }; this.xab.set(x.message_id, x); return x;
  }
  bildir(s) { const e = h('div', { role: 'status', style: 'position:absolute;left:14px;right:14px;top:130px;background:#14110fe8;color:#fff;border-radius:12px;padding:11px 14px;font-size:15px;text-align:center;z-index:2' }, s); this.el.querySelector('.ekr').append(e); setTimeout(() => e.remove(), 1900); }
  qil(f) { return this.navbat = this.navbat.then(f).catch(e => console.error(e)); }
  odam() { return { id: this.kim, is_bot: false, first_name: this.kim === EGA ? L("Siz", "Вы", "You") : L("Aziz", "Азиз", "Aziz"), language_code: this.cfg.tillar[0] }; }
  yub(x, kim = this.kim) { const m = { message_id: ++this.mid, chat: { id: kim, type: 'private' }, ...x, _men: true }; this.xab.set(m.message_id, m); return ishla(this.ctx, { update_id: ++this.uid, message: { ...m, from: this.odam() } }); }
  ayt(s) { return this.qil(async () => { const joy = this.kb[this.kim]?.[0]?.[0]; this.kb[this.kim] = null; await this.yub({ text: s }); void joy; this.chiz(); }); }
  rasm() { return this.qil(async () => { await this.yub({ photo: [{ file_id: namunaChek() }] }); this.chiz(); }); }
  klavBos(b) { return this.qil(async () => { this.kb[this.kim] = null; await this.yub(b.request_contact ? { contact: { phone_number: '998901234567' }, text: undefined, _k: '📱 +998 90 123 45 67' } : b.request_location ? { location: { latitude: 41.311, longitude: 69.279 }, _k: L("📍 Joylashuv", "📍 Геолокация", "📍 Location") } : { text: b.text }); this.chiz(); }); }
  bosX(x, data) { return this.qil(async () => { await ishla(this.ctx, { update_id: ++this.uid, callback_query: { id: 'c', from: this.odam(), message: x, data } }); this.chiz(); }); }
  top(r) { return [...this.xab.values()].filter(x => x.chat.id === this.kim).reverse().flatMap(x => (x.reply_markup?.inline_keyboard || []).flat().map(b => ({ x, b }))).find(({ b }) => r.test(b.callback_data)); }
  async bos(r) { const t = this.top(r); if (!t) return false; await this.bosX(t.x, t.b.callback_data); return true; }
  oxir() { return [...this.xab.values()].filter(x => x.chat.id === this.kim && !x._men).at(-1); }
  kimga(k) { this.kim = k; if (k === EGA) this.yangiEga = false; this.chiz(); }
  // Botni boshidan ochib, kerakli joygacha o'zi boradi
  boshla(yol = []) { return this.qil(async () => { this.kim = MIJOZ; this.tozala(); this.yangila(); this.ctx.cfg.banner = this.cfg.bannerYoq ? null : (await this.bezak()).banner; const u = { id: MIJOZ, til: this.cfg.tillar.length > 1 && !yol.includes('til') ? this.cfg.tillar[0] : null, savat: [], holat: null, birinchi: Date.now() }; if (u.til) this.o.odamSaqla(u); await this.yub({ text: '/start' }); for (const d of yol.filter(x => x !== 'til')) { const t = this.top(new RegExp('^' + d)); if (!t) break; await ishla(this.ctx, { update_id: ++this.uid, callback_query: { id: 'c', from: this.odam(), message: t.x, data: t.b.callback_data } }); } this.chiz(); }); }
  qoy(cfg, yol) { this.cfg = cfg; return this.boshla(yol); }
  chiq() { this.el.classList.remove('chiq'); void this.el.offsetWidth; this.el.classList.add('chiq'); }
  chiz(yon) {
    this.tM.setAttribute('aria-pressed', this.kim === MIJOZ); this.tE.setAttribute('aria-pressed', this.kim === EGA); this.tE.classList.toggle('nuqta', this.yangiEga); this.el.classList.toggle('tahr', !!this.tahrirda);
    const q = [...this.xab.values()].filter(x => x.chat.id === this.kim), T = t => t && this.tahrirda ? { 'data-t': t } : {}, tah = (t, f) => e => { if (this.tahrirda && t) { e.preventDefault(); this.onTahrir?.(t); } else f?.(); };
    almash(this.lenta, q.length ? q.map(x => x._men ? h('div.xab.men', h('div.pu', x.photo ? h('img', { src: x.photo[0].file_id, alt: L("Chek", "Чек", "Receipt"), style: 'margin:0' }) : x.text ?? x._k)) :
      h('div.xab' + (x.reply_markup?.inline_keyboard?.length ? '.menyu' : ''), h('div.pu', { ...T(x._tahrir), ...(this.tahrirda && x._tahrir ? { onclick: tah(x._tahrir), role: 'button', tabindex: 0, onkeydown: e => e.key === 'Enter' && this.onTahrir?.(x._tahrir) } : {}) }, x.photo && h('img', { src: x.photo[0].file_id.replace(/^fayl:/, '/fayl/'), alt: '' }), h('span', { html: (x.text || '').replace(/<a /g, '<a target="_blank" rel="noopener" ') })),
        x.reply_markup?.inline_keyboard?.length && h('div.tg', x.reply_markup.inline_keyboard.map(r => h('div.tq', r.map(b => h('button' + (yon === b.callback_data ? '.yon' : ''), { type: 'button', ...T(b._tahrir), onclick: tah(b._tahrir, () => this.bosX(x, b.callback_data)) }, b.text))))))) :
      h('p.kichik', { style: 'text-align:center;padding:20px' }, L("Mijoz buyurtma bersa yoki yozsa, sizga shu yerga keladi. \"Mijoz ko'radi\" ga o'tib sinab ko'ring.", "Когда клиент закажет или напишет, вы увидите это здесь. Попробуйте на вкладке «Видит клиент».", "When a customer orders or writes, it arrives here. Try it in \"Customer sees\".")));
    const k = this.kb[this.kim]; this.klav.hidden = !k; almash(this.klav, (k || []).flat().map(b => h('button', { type: 'button', onclick: () => this.klavBos(b) }, b.text))); this.lenta.scrollTop = 1e9;
  }
}
const kut = ms => new Promise(r => setTimeout(r, ms));
// Sinov mijozi: botni o'zi bosib chiqadi, natijani dvigatel holatidan tekshiradi
export async function sinovMijoz(t, cfg, qadam) {
  const tez = matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : 420; let ok = true;
  const b = async r => { const x = t.top(r); if (!x) throw new Error('tugma ' + r); t.chiz(x.b.callback_data); await kut(tez); await t.bosX(x.x, x.b.callback_data); await kut(tez / 2); }, yoz = async () => { const k = t.kb[MIJOZ]?.[0]?.[0]; if (k?.request_contact || k?.request_location) { await kut(tez); await t.klavBos(k); await kut(tez / 2); return true; } return false; };
  const q = async (nom, f) => { const tug = qadam(nom); try { await f(); tug(true); } catch (e) { console.error(e); ok = false; tug(false); } }, son = tur => t.o.yozuvlar({ tur }).length, kerak = x => { if (!x) throw new Error('natija yo‘q'); };
  await t.boshla(); await q(L("Botni ochdi, salomni ko'rdi", "Открыл бота, увидел приветствие", "Opened the bot and saw the greeting"), async () => { kerak(t.oxir()?.text); await kut(tez); });
  if (cfg.qismlar.includes('katalog')) await q(L("Mahsulot tanlab, buyurtma berdi", "Выбрал товар и сделал заказ", "Picked a product and placed an order"), async () => {
    await b(/^kat$/); if (t.top(/^k:0$/)) await b(/^k:0$/); await b(/^p:/); if (!t.top(/^s\+/)) await b(/^p:\w+:\w+/); await b(/^s\+/); for (let i = 0; i < 40 && cfg.dokon.engKam > t.o.odam(MIJOZ).savat.reduce((a, s) => a + s.soni * (cfg.dokon.mahsulotlar.find(m => m.id === s.id)?.narx || 0), 0); i++) await t.bos(/^sq:0:\+/);
    await b(/^ras$/); if (t.top(/^pr:/)) await b(/^pr:/); for (let i = 0; i < 2; i++) await yoz(); await b(/^ok:/); kerak(son('buyurtma') === 1); if (cfg.dokon.karta) { await kut(tez); await t.rasm(); kerak(t.o.yozuv(1).holat === 'yangi'); } });
  if (cfg.qismlar.includes('yozilish')) await q(L("Bo'sh vaqtni topib, yozildi", "Нашёл свободное время и записался", "Found a free time and booked it"), async () => { await b(/^m$/).catch(() => t.ayt('/menu')); await b(/^y$/); await b(/^ys:/); if (t.top(/^yu:/) && !t.top(/^yd:/)) await b(/^yu:/); await b(/^yd:/); await b(/^yt:/); await yoz(); await b(/^yok/); kerak(son('yozilish') === 1); });
  if (cfg.qismlar.includes('ariza')) await q(L("Hamma savolga javob berib, ariza yubordi", "Ответил на вопросы и отправил заявку", "Answered every question and sent a request"), async () => {
    await b(/^m$/).catch(() => t.ayt('/menu')); await b(/^a$/); for (let i = 0; i < 25 && !/^aok/.test(t.oxir()?.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data || ''); i++) { if (await yoz()) continue; if (/^at:/.test(t.oxir()?.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data || '')) { await b(/^at:/); continue; } const m = cfg.ariza.maydonlar[t.o.odam(MIJOZ).holat?.i]; await kut(tez / 2); if (m?.tur === 'rasm') await t.rasm(); else await t.ayt(m?.tur === 'raqam' ? '25' : L("Namuna javob", "Пример ответа", "Sample answer")); } await b(/^aok/); kerak(son('ariza') === 1); });
  await q(L("Ish sizga yetib keldi, siz qabul qildingiz", "Заявка пришла вам, вы её приняли", "The request reached you and you accepted it"), async () => { t.kimga(EGA); await kut(tez); const r = t.o.yozuvlar({ holat: ['yangi'] }).length; kerak([...t.xab.values()].some(x => x.chat.id === EGA)); if (r) await b(/^d:\d+:q/); kerak(t.o.yozuvlar({ holat: ['qabul'] }).length); await kut(tez * 1.5); });
  await q(L("Mijozga javob bordi", "Клиент получил ответ", "The customer got the answer"), async () => { t.kimga(MIJOZ); kerak(t.oxir()?.text); await kut(tez); }); void matn; return ok;
}
