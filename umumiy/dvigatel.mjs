// Bot dvigateli. Brauzerdagi telefon ham, haqiqiy bot ham aynan shu fayl bilan ishlaydi.
// ctx = { cfg, api(method, params), ombor, hozir(), tarif: { belgi, kutadi } }
import { topTogri } from './topuvchi.mjs';
import { esc, pul, kes, kun, kunBoshi, kunNomi, soat, haftaKuni, daq, telefon, TILLAR, yangiId } from './vosita.mjs';
import { matn } from './matn.mjs';
import { bolimMenyu, bolimBos, bolimYoz, taklif } from './bolim.mjs';
import { ssenKunlik } from './ssen.mjs'; import { xonaOzgardi, qoshilish, tolovOldi, tolandi, kodBilan, havolaBilan, kattaQabul, azolikVaqti, guruhNazorat } from './maxsus.mjs';

const TIL_NOMI = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' };
const MAX_TURDOSH = 99, SAHIFA = 8;
export const bor = (cfg, q) => cfg.qismlar.includes(q);
const topM = (cfg, id) => cfg.dokon?.mahsulotlar?.find(m => m.id === id);
export const qoldiqKalit = (mid, tid) => `q:${mid}:${tid || ''}`;

export function promoHisob(cfg, kod, summa, hozir, ishlatilgan) {
  const p = (cfg.dokon.promolar || []).find(x => x.kod.toUpperCase() === String(kod || '').trim().toUpperCase());
  if (!p || !p.qiymat || (p.gacha && kun(hozir) > p.gacha) || (p.soni && ishlatilgan >= p.soni)) return null;
  const ch = p.turi === '%' ? Math.floor(summa * Math.min(100, p.qiymat) / 100) : Math.min(summa, p.qiymat);
  return { kod: p.kod, chegirma: ch, soni: p.soni || 0 };
}

export function boshVaqtlar(cfg, xizmat, ustalar, k, band, hozir) {
  const qadam = cfg.navbat.qadam || 30, uz = xizmat.daqiqa * 60e3, b0 = kunBoshi(k), out = new Map();
  for (const u of ustalar) {
    if (!u.kunlar.includes(haftaKuni(k))) continue;
    for (let m = daq(u.dan); m + xizmat.daqiqa <= daq(u.gacha); m += qadam) {
      const a = b0 + m * 60e3;
      if (a < hozir + 15 * 60e3 || out.has(a)) continue;
      if (!band.some(x => x.usta === u.id && x.a < a + uz && a < x.b)) out.set(a, u.id);
    }
  }
  return [...out].sort((x, y) => x[0] - y[0]);
}

export async function ishla(ctx, up) { return new Suhbat(ctx, up).yur(); }

class Suhbat {
  constructor(ctx, up) {
    this.ctx = ctx; this.cfg = ctx.cfg; this.o = ctx.ombor; this.up = up; this.hozir = ctx.hozir();
    this.cb = up.callback_query; this.msg = up.message || this.cb?.message; this.kim = this.cb ? this.cb.from : up.message?.from;
  }
  t(k, v) { return matn(this.cfg, k, this.til, v); }
  te(k, v) { return matn(this.cfg, k, this.cfg.egaTil || 'uz', v); }
  tug(k, data, v) { return { text: this.t(k, v), callback_data: data, _tahrir: 'matn:' + k }; }
  id() { return yangiId() + yangiId(); }
  get orqa() { return [this.tug('b_menyu', 'm')]; }

  async yur() {
    if (this.up.chat_join_request) return qoshilish(this.ctx, this.up.chat_join_request); if (this.up.pre_checkout_query) return tolovOldi(this.ctx, this.up.pre_checkout_query);
    if (this.up.edited_message) { const m = this.up.edited_message; if (m.chat.type !== 'private' && m.from && !await this.o.rol(m.from.id)) await guruhNazorat(this, m); return; }
    if (this.up.my_chat_member) {
      const c = this.up.my_chat_member; if (c.chat.type !== 'private') return xonaOzgardi(this.ctx, c);
      const u = await this.o.odam(c.from.id); if (u) { u.toxtatgan = c.new_chat_member.status === 'kicked'; await this.o.odamSaqla(u); }
      return;
    }
    if (this.up.message?.sender_chat && this.msg.chat.type !== 'private') return guruhNazorat(this, this.up.message);
    if (!this.kim || this.kim.is_bot || !this.msg) return;
    if (this.msg.chat.type !== 'private') return this.guruh();
    let u = await this.o.odam(this.kim.id);
    const matni = this.up.message?.text || '';
    const kod = matni.match(/^\/start (ega|xodim)_(\w+)/);
    if (!u && this.ctx.tarif?.kutadi && !kod) {
      this.til = this.tilTop(); await this.o.kutdi?.();
      if (this.cb) return this.javob();
      return this.ctx.api('sendMessage', { chat_id: this.msg.chat.id, text: this.t('kutish') });
    }
    if (!u) { this.yangi = true; u = { id: this.kim.id, til: this.cfg.tillar.length === 1 ? this.cfg.tillar[0] : null, holat: null, savat: [], birinchi: this.hozir }; }
    u.ism = kes([this.kim.first_name, this.kim.last_name].filter(Boolean).join(' ') || 'Mijoz', 60); u.username = this.kim.username || null; u.toxtatgan = false; u.oxirgi = this.hozir;
    if (u.holat && this.hozir - u.holat.vaqt > 864e5) u.holat = null;
    this.u = u; this.til = u.til && this.cfg.tillar.includes(u.til) ? u.til : this.tilTop();
    await this.o.odamSaqla(u);
    try {
      if (this.cb) await this.bosildi(this.cb.data || '');
      else if (kod) await this.ulash(kod[2]);
      else await this.yozildi(this.up.message, matni);
    } finally { await this.o.odamSaqla(u); if (this.cb) await this.javob(); }
  }
  tilTop() { const k = this.kim.language_code?.slice(0, 2); return this.cfg.tillar.includes(k) ? k : this.cfg.tillar[0]; }
  async javob(text, alert) { if (this._j) return; this._j = true; try { await this.ctx.api('answerCallbackQuery', { callback_query_id: this.cb.id, ...(text ? { text, show_alert: !!alert } : {}) }); } catch { } }
  holat(k, v = {}) { this.u.holat = k ? { k, ...v, vaqt: this.hozir } : null; }

  yubor(text, tug, q = {}) {
    return this.ctx.api('sendMessage', { chat_id: this.u.id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...(tug ? { reply_markup: Array.isArray(tug) ? { inline_keyboard: tug } : tug } : {}), ...q });
  }
  // Menyuda yurganda bitta xabar o'zgaradi, chat to'lib ketmaydi
  async ekran(text, tug, { rasm, tahrir } = {}) {
    const q = tahrir ? { _tahrir: tahrir } : {}, rm = { inline_keyboard: tug }, chat_id = this.u.id;
    if (this.cb) {
      const eskiRasm = !!this.msg.photo, message_id = this.msg.message_id;
      try {
        if (!eskiRasm && !rasm) return await this.ctx.api('editMessageText', { chat_id, message_id, text, parse_mode: 'HTML', reply_markup: rm, link_preview_options: { is_disabled: true }, ...q });
        if (eskiRasm && rasm && this.xuddi) return await this.ctx.api('editMessageCaption', { chat_id, message_id, caption: text, parse_mode: 'HTML', reply_markup: rm, ...q });
        await this.ctx.api('deleteMessage', { chat_id, message_id });
      } catch (e) { if (/not modified/.test(e.message)) return; if (e.code === 403) throw e; }
    }
    if (rasm) return this.ctx.api('sendPhoto', { chat_id, photo: rasm, caption: text, parse_mode: 'HTML', reply_markup: rm, ...q });
    return this.yubor(text, tug, q);
  }

  // ---------- menyu ----------
  async menyu(salom) {
    this.holat(null); if (salom && this.u.fk) await havolaBilan(this); this.ega = bor(this.cfg, 'bolimlar') && await this.o.rol(this.u.id) === 'ega';
    const c = this.cfg, t = [], n = this.u.savat.reduce((a, x) => a + x.soni, 0);
    if (bor(c, 'katalog')) { t.push([this.tug('b_katalog', 'kat')]); const s = this.tug('b_savat', 'sav'); if (n) s.text += ` (${n})`; t.push([s, this.tug('b_buyurtmalarim', 'buy')]); }
    if (bor(c, 'yozilish')) t.push([this.tug('b_yozilish', 'y'), this.tug('b_yozilishlarim', 'ym')]);
    if (bor(c, 'ariza')) t.push([this.tug('b_ariza', 'a')]);
    if (bor(c, 'bolimlar')) t.push(...bolimMenyu(this));
    const p = []; if (bor(c, 'savollar') && c.savollar?.length) p.push(this.tug('b_savollar', 'f'));
    p.push(this.tug('b_aloqa', 'al')); t.push(p); if (c.sayt) t.push([{ text: this.t('b_sayt'), url: c.sayt, _tahrir: 'matn:b_sayt' }]);
    if (c.tillar.length > 1) t.push([this.tug('b_til', 'til')]);
    const haqida = c.haqida ? esc(c.haqida) + '\n' : '';
    const text = salom ? this.t('salom', { ism: this.u.ism.split(' ')[0], nom: c.nom, haqida }) + (this.ctx.tarif?.belgi ? this.t('botxona') : '') : this.t('menyu');
    if (salom && c.banner && !c.bannerYoq) try {
      await this.ctx.api('sendPhoto', { chat_id: this.u.id, photo: c.banner, caption: text, parse_mode: 'HTML', _tahrir: 'matn:salom' });
      if (this.cb) await this.ctx.api('deleteMessage', { chat_id: this.u.id, message_id: this.msg.message_id }).catch(() => { }); return this.yubor(this.t('menyu'), t, { _tahrir: 'matn:menyu' });
    } catch (e) { if (e.code === 403) throw e; }
    return this.ekran(text, t, { tahrir: salom ? 'matn:salom' : 'matn:menyu' });
  }
  tilSora() { return this.ekran(this.t('til_tanla'), this.cfg.tillar.map(x => [{ text: TIL_NOMI[x], callback_data: 'til:' + x }])); }

  async yozildi(m, s) {
    if (m.successful_payment) return tolandi(this, m.successful_payment);
    if (/^\/start k_/.test(s)) await taklif(this, s); { const f = s.match(/^\/start f_([a-z0-9]{1,12})_(\d{1,12})$/); if (f) this.u.fk = [f[1], f[2]]; }
    if (!/^\/admin/.test(s) && !await this.obunami()) return this.obunaSora();
    if (/^\/start/.test(s)) { await this.o.hodisa('start'); if (!this.u.til) return this.tilSora(); return this.menyu(true); }
    if (/^\/admin/.test(s) && await this.o.rol(this.u.id)) {
      const b = await this.o.bugun(); return this.yubor(this.te('e_bugun', { a: b.odam, b: b.ish, c: pul(b.summa, this.cfg.egaTil) }));
    }
    if (/^\/(menu|bekor|help)/.test(s)) return this.menyu();
    if (m.reply_to_message && await this.o.rol(this.u.id)) { if (await this.egaJavobi(m)) return; }
    const h = this.u.holat;
    if (h) {
      if (s && s === this.t('b_bekor')) { await this.yubor(this.t('bekor_ok'), { remove_keyboard: true }); return this.menyu(); }
      if (h.k === 'promo') return this.promo(s);
      if (h.k === 'ras') return this.rasmiyJavob(m, s);
      if (h.k === 'yoz' && h.qadam === 'tel') { const tel = await this.telOl(m, s); if (tel) return this.yozXulosa(); return; }
      if (h.k === 'yoz' && h.qadam === 'ok' && s) return this.yozXulosa();
      if (h.k === 'ar') return this.arizaJavob(m, s);
      if (h.k === 'chat') return this.chatga(m, s);
      if (h.k === 'z') return bolimYoz(this, s, m);
    }
    if (m.photo || m.document) { const r = (await this.o.yozuvlar({ odam: this.u.id, holat: ['tolov'], soni: 1 }))[0]; if (r) return this.chek(r, m); }
    if (s && !s.startsWith('/')) {
      if (bor(this.cfg, 'bolimlar') && (await kodBilan(this, s) || await topTogri(this, s))) return;
      const f = this.savolTop(s); if (f) return this.yubor(`<b>${esc(f.s)}</b>\n${esc(f.j)}`, [[this.tug('b_yoz', 'chat')], this.orqa]);
      if (bor(this.cfg, 'katalog') && s.trim().length >= 3) {
        const q = s.trim().toLowerCase(), top = this.cfg.dokon.mahsulotlar.filter(x => !x.yashirin && x.nom.toLowerCase().includes(q)).slice(0, 8);
        if (top.length) return this.yubor(this.t('mahsulot_tanla'), [...top.map(x => [this.mTug(x)]), this.orqa]);
      }
    }
    return this.yubor(this.t('tushunmadim'), [[this.tug('b_yoz', 'chat')], this.orqa], { _tahrir: 'matn:tushunmadim' });
  }
  savolTop(s) {
    if (!bor(this.cfg, 'savollar')) return null;
    const soz = x => new Set(x.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(w => w.length > 3).map(w => w.slice(0, 5)));
    const a = soz(s); let eng = null, b = 0;
    for (const f of this.cfg.savollar || []) { const q = soz(f.s); if (!q.size) continue; let n = 0; for (const w of a) if (q.has(w)) n++; const r = n / Math.min(q.size, 4); if (r > b) { b = r; eng = f; } }
    return b >= 0.5 ? eng : null;
  }

  async bosildi(d) {
    const [k, a, b] = d.split(':');
    if (k === 'd') return this.egaQaror(+a, b);
    if (k === 'ob') { if (!await this.obunami()) return this.javob(this.t('z_obunayoq'), true); return this.menyu(true); }
    if (!await this.obunami()) return this.obunaSora();
    if (k !== 'sq' && k !== 'mq') await this.o.hodisa('tugma', k);
    if (!['pr', 'ok', 'rt', 'yok', 'at', 'ao', 'ab', 'aok'].includes(k) && this.u.holat && !k.startsWith('y') && k !== 'ze' && k !== 'zj' && k !== 'zc') this.holat(null);
    const c = this.cfg;
    switch (k) {
      case 'm': return this.menyu();
      case 'til': if (a && c.tillar.includes(a)) { this.u.til = this.til = a; return this.menyu(true); } return this.tilSora();
      case 'al': return this.aloqa();
      case 'chat': this.holat('chat'); return this.ekran(this.t('chat_yoz'), [this.orqa], { tahrir: 'matn:chat_yoz' });
      case 'f': return this.ekran(this.t('savol_tanla'), [...(c.savollar || []).map((f, i) => [{ text: kes(f.s, 60), callback_data: 'fj:' + i, _tahrir: 'savol:' + i }]), this.orqa], { tahrir: 'matn:savol_tanla' });
      case 'fj': { const f = c.savollar?.[+a]; if (!f) return this.eski(); return this.ekran(`<b>${esc(f.s)}</b>\n${esc(f.j)}`, [[this.tug('b_orqaga', 'f'), this.tug('b_yoz', 'chat')], this.orqa], { tahrir: 'savol:' + a }); }
      case 'x': return;
    }
    if (/^z\w?$/.test(k)) return bolimBos(this, d);
    if (bor(c, 'katalog')) switch (k) {
      case 'kat': return this.katalog();
      case 'k': return this.bolim(+a, +b || 0);
      case 'p': return this.mahsulot(a, b || '', 1);
      case 'mq': { const [mid, tid] = a.split('.'); this.xuddi = true; return this.mahsulot(mid, tid, +b); }
      case 's+': return this.savatga(a, +b);
      case 'sav': return this.savat();
      case 'sq': return this.savatSon(a, b);
      case 'tz': this.u.savat = []; this.u.promo = null; return this.savat();
      case 'pk': this.holat('promo'); return this.ekran(this.t('promo_yoz'), [[this.tug('b_orqaga', 'sav')]]);
      case 'ras': return this.rasmiy();
      case 'pr': return this.rasmiyOlish(a);
      case 'rt': this.u.tel = null; return this.rasmiy();
      case 'ok': return this.rasmiyOk(a);
      case 'buy': return this.buyurtmalar();
    }
    if (bor(c, 'yozilish')) switch (k) {
      case 'y': this.holat(null); return this.yoz();
      case 'ys': this.holat('yoz', { x: a, kochir: this.u.holat?.kochir }); return this.yozUsta();
      case 'yu': if (this.u.holat?.k !== 'yoz') return this.eski(); this.u.holat.u = a; return this.yozKun();
      case 'yk': if (this.u.holat?.k !== 'yoz' || !this.u.holat.x) return this.eski(); return this.yozKun(+a || 0);
      case 'yd': if (this.u.holat?.k !== 'yoz') return this.eski(); return this.yozSoat(a);
      case 'yt': if (this.u.holat?.k !== 'yoz') return this.eski(); return this.yozVaqt(+a * 60e3, b);
      case 'yok': return this.yozOk(a);
      case 'yr': this.u.tel = null; if (this.u.holat?.k !== 'yoz') return this.eski(); return this.yozTel();
      case 'ym': return this.yozuvlarim();
      case 'yb': return this.ekran(this.t('rostdan'), [[this.tug('b_ha', 'ybh:' + a), this.tug('b_yoq', 'ym')]]);
      case 'ybh': return this.yozBekor(+a);
      case 'yc': return this.yozKochir(+a);
    }
    if (bor(c, 'ariza')) switch (k) {
      case 'a': this.holat('ar', { i: 0, j: [], kod: yangiId() }); return this.arizaSavol();
      case 'at': return this.arizaTanlov(+a, +b);
      case 'ao': return this.arizaOtkaz(+a);
      case 'ab': if (this.u.holat?.k !== 'ar') return this.eski(); this.u.holat.i = Math.max(0, this.u.holat.i - 1); return this.arizaSavol();
      case 'aok': return this.arizaOk(a);
    }
    return this.eski();
  }
  // Kanalga obuna sharti. Telegram javob bermasa yoki bot kanalda admin bo'lmasa odam to'silmaydi
  async obunami() {
    const k = this.cfg.obuna; if (!k || await this.o.rol(this.u.id)) return true; if (this.u.obuna && this.hozir - this.u.obuna < 36e5) return true;
    try { const a = await this.ctx.api('getChatMember', { chat_id: k, user_id: this.u.id }); if (a?.status && (['left', 'kicked'].includes(a.status) || (a.status === 'restricted' && !a.is_member))) return false; } catch (e) { if (e.code === 403) return true; } this.u.obuna = this.hozir; return true;
  }
  obunaSora() { const k = this.cfg.obuna; return this.yubor(this.t('z_obuna', { s: k }), [[{ text: k, url: 'https://t.me/' + k.slice(1) }], [this.tug('z_tekshir', 'ob')]]); }
  async eski() { await this.javob(this.t('eskirgan')); return this.menyu(); }

  aloqa() {
    const c = this.cfg, q = [`<b>${esc(c.nom)}</b>`];
    if (c.haqida) q.push(esc(c.haqida)); if (c.telefon) q.push('📱 ' + esc(c.telefon)); if (c.manzil) q.push('📍 ' + esc(c.manzil));
    if (c.ishVaqti) q.push('🕘 ' + this.t('ish_vaqti', { s: c.ishVaqti }));
    return this.ekran(q.join('\n'), [[this.tug('b_yoz', 'chat')], this.orqa], { tahrir: 'aloqa' });
  }

  // ---------- do'kon ----------
  bolimlar() { return [...new Set(this.cfg.dokon.mahsulotlar.filter(m => !m.yashirin).map(m => m.bolim || ''))]; }
  mTug(m) { const n = m.turlar?.length ? Math.min(...m.turlar.map(t => t.narx || m.narx)) : m.narx; return { text: `${kes(m.nom, 34)} · ${pul(n, this.til)}`, callback_data: 'p:' + m.id, _tahrir: 'mahsulot:' + m.id }; }
  katalog() {
    const b = this.bolimlar();
    if (!b.length) return this.ekran(this.t('katalog_bosh'), [this.orqa]);
    if (b.length === 1) return this.bolim(0, 0);
    const t = b.map((x, i) => ({ text: kes(x || '•', 30), callback_data: 'k:' + i })), q = [];
    while (t.length) q.push(t.splice(0, 2));
    return this.ekran(this.t('bolim'), [...q, this.orqa], { tahrir: 'matn:bolim' });
  }
  bolim(i, s) {
    const b = this.bolimlar(); if (!(i in b)) return this.katalog();
    const m = this.cfg.dokon.mahsulotlar.filter(x => !x.yashirin && (x.bolim || '') === b[i]), jami = Math.ceil(m.length / SAHIFA); s = Math.min(Math.max(0, s), jami - 1);
    const t = m.slice(s * SAHIFA, (s + 1) * SAHIFA).map(x => [this.mTug(x)]);
    if (jami > 1) t.push([{ text: s ? '‹' : ' ', callback_data: s ? `k:${i}:${s - 1}` : 'x' }, { text: `${s + 1}/${jami}`, callback_data: 'x' }, { text: s < jami - 1 ? '›' : ' ', callback_data: s < jami - 1 ? `k:${i}:${s + 1}` : 'x' }]);
    t.push(b.length > 1 ? [this.tug('b_orqaga', 'kat'), ...this.orqa] : this.orqa);
    return this.ekran((b[i] ? `<b>${esc(b[i])}</b>\n` : '') + this.t('mahsulot_tanla'), t, { tahrir: 'matn:mahsulot_tanla' });
  }
  async qoldiq(m, tid) { const q = tid ? m.turlar?.find(t => t.id === tid)?.qoldiq : m.qoldiq; return q === null || q === undefined || q === '' ? Infinity : Math.max(0, q - await this.o.ishlatilgan(qoldiqKalit(m.id, tid))); }
  async mahsulot(id, tid, n) {
    const m = topM(this.cfg, id); if (!m || m.yashirin) { await this.javob(this.t('mahsulot_yoq')); return this.katalog(); }
    const bi = this.bolimlar().indexOf(m.bolim || ''), orqa = [this.tug('b_orqaga', 'k:' + bi), this.tug('b_savat', 'sav')], tahrir = 'mahsulot:' + id;
    const bosh = `<b>${esc(m.nom)}</b>` + (m.tavsif ? `\n${esc(kes(m.tavsif, 600))}` : '');
    if (m.turlar?.length && !tid) {
      const q = []; for (const t of m.turlar) { const k = await this.qoldiq(m, t.id); q.push([{ text: `${kes(t.nom, 26)} · ${k ? pul(t.narx || m.narx, this.til) : this.t('tugagan')}`, callback_data: k ? `p:${id}:${t.id}` : 'x' }]); }
      return this.ekran(bosh + '\n\n' + this.t('tur_tanla'), [...q, orqa], { rasm: m.rasm, tahrir });
    }
    const t = m.turlar?.find(x => x.id === tid); if (m.turlar?.length && !t) return this.mahsulot(id, '', 1);
    const narx = t?.narx || m.narx, k = await this.qoldiq(m, tid);
    if (!k) return this.ekran(`${bosh}\n<b>${pul(narx, this.til)}</b> · ${this.t('tugagan')}`, [orqa], { rasm: m.rasm, tahrir });
    n = Math.min(Math.max(1, n || 1), Math.min(k, MAX_TURDOSH));
    const kod = `${id}.${tid || ''}`;
    return this.ekran(`${bosh}${t ? `\n${esc(t.nom)}` : ''}\n<b>${pul(narx, this.til)}</b>${k !== Infinity && k <= 5 ? ' · ' + this.t('qoldi', { n: k }) : ''}`, [
      [{ text: '−', callback_data: n > 1 ? `mq:${kod}:${n - 1}` : 'x' }, { text: String(n), callback_data: 'x' }, { text: '+', callback_data: n < Math.min(k, MAX_TURDOSH) ? `mq:${kod}:${n + 1}` : 'x' }],
      [this.tug('b_savatga', `s+:${kod}:${n}`)], orqa], { rasm: m.rasm, tahrir });
  }
  async savatga(kod, n) {
    const [id, tid] = kod.split('.'), m = topM(this.cfg, id); if (!m) { await this.javob(this.t('mahsulot_yoq')); return this.katalog(); }
    const bk = this.u.savat.find(x => x.id === id && (x.tur || '') === tid), k = await this.qoldiq(m, tid);
    if ((bk?.soni || 0) + n > Math.min(k, MAX_TURDOSH)) return this.javob(this.t('yetarli_emas', { n: Math.min(k, MAX_TURDOSH) }), true);
    if (!bk && this.u.savat.length >= 30) return this.javob('30', true);
    if (bk) bk.soni += n; else this.u.savat.push({ id, tur: tid || '', soni: n });
    await this.javob(this.t('qoshildi')); return this.savat();
  }
  // Narx har safar qaytadan hisoblanadi, savatda narx saqlanmaydi
  async hisob(olish) {
    const q = []; let summa = 0, ozgardi = false;
    for (const s of this.u.savat) {
      const m = topM(this.cfg, s.id), t = s.tur ? m?.turlar?.find(x => x.id === s.tur) : null;
      if (!m || m.yashirin || (s.tur && !t) || (!s.tur && m.turlar?.length)) { ozgardi = true; continue; }
      const k = await this.qoldiq(m, s.tur); if (!k) { ozgardi = true; continue; }
      if (s.soni > k) { s.soni = k; ozgardi = true; }
      const narx = t?.narx || m.narx; summa += narx * s.soni;
      q.push({ id: s.id, tur: s.tur, nom: m.nom + (t ? ` (${t.nom})` : ''), narx, soni: s.soni, chek: k !== Infinity ? (t ? t.qoldiq : m.qoldiq) : null });
    }
    if (ozgardi) this.u.savat = q.map(x => ({ id: x.id, tur: x.tur, soni: x.soni }));
    let promo = null; if (this.u.promo && summa) { promo = promoHisob(this.cfg, this.u.promo, summa, this.hozir, await this.o.ishlatilgan('p:' + this.u.promo.toUpperCase())); if (!promo) this.u.promo = null; }
    const d = this.cfg.dokon, keyin = summa - (promo?.chegirma || 0);
    let yet = null; if (olish === 'yet') yet = d.yetkazish === 'pullik' && !(d.bepulDan && keyin >= d.bepulDan) ? d.yetNarx || 0 : 0;
    return { q, summa, promo, yet, jami: keyin + (yet || 0), ozgardi };
  }
  hisobMatn(h, til = this.til) {
    const t = (k, v) => matn(this.cfg, k, til, v);
    return h.q.map(x => `${esc(kes(x.nom, 60))} × ${x.soni} = ${pul(x.narx * x.soni, til)}`).join('\n') + '\n' +
      (h.promo ? '\n' + t('chegirma', { k: h.promo.kod, s: pul(h.promo.chegirma, til) }) : '') + (h.yet !== null && h.yet !== undefined ? '\n' + t('yetkazish', { s: h.yet ? pul(h.yet, til) : t('bepul') }) : '') + '\n' + t('jami', { s: pul(h.jami, til) });
  }
  async savat() {
    const h = await this.hisob();
    if (!h.q.length) return this.ekran(this.t('savat_bosh'), [[this.tug('b_katalog', 'kat')], this.orqa], { tahrir: 'matn:savat_bosh' });
    const t = h.q.map((x, i) => [{ text: '−', callback_data: `sq:${i}:-` }, { text: `${kes(x.nom, 18)} · ${x.soni}`, callback_data: `p:${x.id}` }, { text: '+', callback_data: `sq:${i}:+` }]);
    t.push([this.tug('b_rasmiy', 'ras')]);
    const p = [this.tug('b_tozala', 'tz')]; if (this.cfg.dokon.promolar?.length) p.unshift(this.tug('b_promo', 'pk'));
    t.push(p, [this.tug('b_katalog', 'kat'), ...this.orqa]);
    return this.ekran((h.ozgardi ? this.t('narx_ozgardi') + '\n\n' : '') + this.t('savat') + '\n\n' + this.hisobMatn(h), t);
  }
  async savatSon(i, a) {
    const s = this.u.savat[+i]; if (!s) return this.savat();
    if (a === '+') { const m = topM(this.cfg, s.id), k = m ? Math.min(MAX_TURDOSH, await this.qoldiq(m, s.tur)) : 0; if (s.soni + 1 > k) return this.javob(this.t('yetarli_emas', { n: k }), true); s.soni++; }
    else if (--s.soni < 1) this.u.savat.splice(+i, 1);
    return this.savat();
  }
  async promo(s) {
    const h = await this.hisob(), kod = s.trim().toUpperCase(), p = promoHisob(this.cfg, kod, h.summa, this.hozir, await this.o.ishlatilgan('p:' + kod));
    if (!p) return this.yubor(this.t('promo_xato'), [[this.tug('b_orqaga', 'sav')]]);
    this.u.promo = p.kod; this.holat(null); await this.yubor(this.t('promo_ok')); return this.savat();
  }
  async rasmiy() {
    const h = await this.hisob(), d = this.cfg.dokon; if (!h.q.length || h.ozgardi) return this.savat();
    if (d.engKam && h.summa < d.engKam) return this.javob(this.t('eng_kam', { s: pul(d.engKam, this.til) }), true);
    this.holat('ras', { kod: yangiId(), jami: 0 });
    const yet = d.yetkazish !== 'yoq', olib = d.olibKetish || !yet;
    if (yet && olib) { this.u.holat.qadam = 'olish'; return this.ekran(this.t('qanday_olasiz'), [[this.tug('b_yetkazish', 'pr:yet')], [this.tug('b_olib', 'pr:olib')], [this.tug('b_orqaga', 'sav')]]); }
    return this.rasmiyOlish(yet ? 'yet' : 'olib');
  }
  rasmiyOlish(o) {
    if (this.u.holat?.k !== 'ras' || !['yet', 'olib'].includes(o)) return this.eski();
    this.u.holat.olish = o;
    if (o === 'yet') { this.u.holat.qadam = 'joy'; return this.klav(this.t('manzil_yubor'), { text: this.t('b_joylashuv'), request_location: true }); }
    return this.rasmiyTel();
  }
  klav(text, tug) { return this.yubor(text, { keyboard: [[tug], [{ text: this.t('b_bekor') }]], resize_keyboard: true, one_time_keyboard: true }); }
  rasmiyTel() { if (this.u.tel) return this.rasmiyXulosa(); this.u.holat.qadam = 'tel'; return this.klav(this.t('telefon_yubor'), { text: this.t('b_telefon'), request_contact: true }); }
  async telOl(m, s) {
    const tel = telefon(m.contact ? '+' + m.contact.phone_number.replace(/\D/g, '') : s);
    if (!tel) { await this.yubor(this.t('telefon_xato')); return null; }
    this.u.tel = tel; await this.yubor(this.t('yozib_oldim'), { remove_keyboard: true }); return tel;
  }
  async rasmiyJavob(m, s) {
    const h = this.u.holat;
    if (h.qadam === 'joy') {
      if (m.location) h.joy = { lat: m.location.latitude, lon: m.location.longitude };
      else if (s && s.trim().length >= 4 && !s.startsWith('/')) h.joy = { matn: kes(s.trim(), 300) };
      else return this.klav(this.t('manzil_yubor'), { text: this.t('b_joylashuv'), request_location: true });
      if (this.u.tel) await this.yubor(this.t('yozib_oldim'), { remove_keyboard: true });
      return this.rasmiyTel();
    }
    if (h.qadam === 'tel') { if (await this.telOl(m, s)) return this.rasmiyXulosa(); return; }
    return h.qadam === 'ok' ? this.rasmiyXulosa() : this.rasmiy();
  }
  joyMatn(j, til) { return !j ? '' : j.matn ? esc(j.matn) : `<a href="https://maps.google.com/?q=${j.lat},${j.lon}">${matn(this.cfg, 'xaritada', til)}</a>`; }
  async rasmiyXulosa(ogoh) {
    const st = this.u.holat, h = await this.hisob(st.olish); if (!h.q.length) { this.holat(null); return this.savat(); }
    st.qadam = 'ok'; st.jami = h.jami;
    const j = st.olish === 'yet' ? '📍 ' + this.joyMatn(st.joy, this.til) : '🏬 ' + this.t('olib_ketadi') + (this.cfg.manzil ? ': ' + esc(this.cfg.manzil) : '');
    return this.ekran((ogoh || h.ozgardi ? this.t('narx_ozgardi') + '\n\n' : '') + `${this.t('tekshiring')}\n\n${this.hisobMatn(h)}\n\n${j}\n📱 ${esc(this.u.tel)}`, [[this.tug('b_tasdiq', 'ok:' + st.kod)], [this.tug('b_ozgart', 'rt'), this.tug('b_bekor', 'm')]]);
  }
  async rasmiyOk(kod) {
    const st = this.u.holat; if (st?.k !== 'ras' || st.qadam !== 'ok' || st.kod !== kod) return this.eski();
    const h = await this.hisob(st.olish); if (!h.q.length) return this.savat(); if (h.ozgardi || h.jami !== st.jami) return this.rasmiyXulosa(true);
    const karta = this.cfg.dokon.karta, band = {}, chek = {};
    for (const x of h.q) if (x.chek !== null) { const k = qoldiqKalit(x.id, x.tur); band[k] = x.soni; chek[k] = x.chek; }
    if (h.promo) { const k = 'p:' + h.promo.kod.toUpperCase(); band[k] = 1; if (h.promo.soni) chek[k] = h.promo.soni; }
    const r = await this.o.yozuvQosh({ tur: 'buyurtma', odam: this.u.id, kod, holat: karta && h.jami ? 'tolov' : 'yangi', summa: h.jami, band, chek, data: { q: h.q.map(({ chek, ...x }) => x), promo: h.promo, yet: h.yet, jami: h.jami, summa: h.summa, olish: st.olish, joy: st.joy, tel: this.u.tel, ism: this.u.ism } });
    if (!r.ok) return this.rasmiyXulosa(true);
    this.u.savat = []; this.u.promo = null; this.holat(null);
    if (karta && h.jami) return this.ekran(this.t('tolang', { id: r.id, s: pul(h.jami, this.til), karta: karta.replace(/(\d{4})(?=\d)/g, '$1 '), ega: this.cfg.dokon.kartaEga || '' }), [[this.tug('b_menyu', 'm')]]);
    await this.ekran(this.t('tolov_keyin', { id: r.id, s: pul(h.jami, this.til) }), [this.orqa]);
    return this.egagaIsh(r.id);
  }
  async chek(r, m) {
    const f = m.photo?.at(-1)?.file_id || m.document?.file_id;
    const y = await this.o.holatOzgart(r.id, ['tolov'], 'yangi', null, { chek: f, chekHujjat: !m.photo }); if (!y) return this.menyu();
    await (r.tur === 'obuna' ? this.yubor(this.t('v_chek'), [this.orqa]) : this.yubor(this.t('buyurtma_ok', { id: r.id }), [this.orqa], { _tahrir: 'matn:buyurtma_ok' }));
    const chat = await this.o.xabarChati();
    if (chat) try { await this.ctx.api(m.photo ? 'sendPhoto' : 'sendDocument', { chat_id: chat, [m.photo ? 'photo' : 'document']: f, caption: `#${r.id} · ${this.te('e_chek')}` }); } catch { }
    return this.egagaIsh(r.id);
  }
  async buyurtmalar() {
    const r = await this.o.yozuvlar({ odam: this.u.id, tur: 'buyurtma', soni: 5 }); if (!r.length) return this.ekran(this.t('buyurtma_yoq'), [[this.tug('b_katalog', 'kat')], this.orqa]);
    return this.ekran(r.map(x => `<b>#${x.id}</b> · ${kunNomi(kun(x.vaqt), this.til)} · ${pul(x.data.jami, this.til)}\n${this.t('h_' + x.holat)}`).join('\n\n') + (r.some(x => x.holat === 'tolov') ? '\n\n' + this.t('chek_kerak') : ''), [this.orqa]);
  }

  // ---------- yozilish ----------
  xizmat(id) { return this.cfg.navbat.xizmatlar.find(x => x.id === id); }
  ustalar(x, u) { return this.cfg.navbat.ustalar.filter(k => (!k.xizmatlar?.length || k.xizmatlar.includes(x.id)) && (!u || u === '*' || k.id === u)); }
  yoz() {
    const x = this.cfg.navbat.xizmatlar; if (!x.length || !this.cfg.navbat.ustalar.length) return this.ekran(this.t('xizmat_yoq'), [this.orqa]);
    return this.ekran(this.t('xizmat_tanla'), [...x.map(s => [{ text: `${kes(s.nom, 34)}${s.narx ? ' · ' + pul(s.narx, this.til) : ''}`, callback_data: 'ys:' + s.id, _tahrir: 'xizmat:' + s.id }]), this.orqa], { tahrir: 'matn:xizmat_tanla' });
  }
  yozUsta() {
    const x = this.xizmat(this.u.holat.x); if (!x) return this.yoz();
    const u = this.ustalar(x); if (u.length < 2) { this.u.holat.u = u[0]?.id || '*'; return this.yozKun(); }
    return this.ekran(this.t('usta_tanla'), [...u.map(k => [{ text: kes(k.ism, 40), callback_data: 'yu:' + k.id, _tahrir: 'usta:' + k.id }]), [this.tug('b_farqi', 'yu:*')], [this.tug('b_orqaga', 'y')]], { tahrir: 'matn:usta_tanla' });
  }
  async boshlar(k) { const h = this.u.holat, x = this.xizmat(h.x); if (!x) return []; const band = (await this.o.bandlar(kunBoshi(k), kunBoshi(k) + 864e5)).filter(b => b.id !== h.kochir); return boshVaqtlar(this.cfg, x, this.ustalar(x, h.u), k, band, this.hozir); }
  async yozKun(s = 0, ogoh) {
    const kunlar = [], n = this.cfg.navbat.oldinKun || 14;
    for (let i = 0; i < n; i++) { const k = kun(this.hozir + i * 864e5), b = await this.boshlar(k); if (b.length) kunlar.push(k); }
    if (!kunlar.length) return this.ekran(this.t('kun_yoq'), [[this.tug('b_orqaga', 'y'), this.tug('b_yoz', 'chat')], this.orqa]);
    const b = kunlar.slice(s, s + 8).map(k => ({ text: kunNomi(k, this.til), callback_data: 'yd:' + k })), q = []; while (b.length) q.push(b.splice(0, 2));
    if (kunlar.length > 8) q.push([{ text: s ? '‹' : '›', callback_data: 'yk:' + (s ? 0 : 8) }]);
    return this.ekran((ogoh ? ogoh + '\n\n' : '') + this.t('kun_tanla'), [...q, [this.tug('b_orqaga', 'y'), ...this.orqa]], { tahrir: 'matn:kun_tanla' });
  }
  async yozSoat(k, ogoh) {
    if (!/^\d{4}-\d\d-\d\d$/.test(k)) return this.eski();
    const v = (await this.boshlar(k)).slice(0, 40); if (!v.length) return this.yozKun(0, this.t('band'));
    const b = v.map(([a, u]) => ({ text: soat(a), callback_data: `yt:${a / 60e3}:${u}` })), q = []; while (b.length) q.push(b.splice(0, 4));
    return this.ekran((ogoh ? ogoh + '\n\n' : '') + this.t('soat_tanla', { kun: kunNomi(k, this.til) }), [...q, [this.tug('b_orqaga', 'yk'), ...this.orqa]]);
  }
  async yozVaqt(a, usta) {
    const h = this.u.holat, k = kun(a); if (!(await this.boshlar(k)).some(([t]) => t === a)) return this.yozSoat(k, this.t('band'));
    h.a = a; h.usta = usta; h.kod = yangiId();
    if (h.kochir) return this.yozOk(h.kod);
    return this.yozTel();
  }
  yozTel() { if (this.u.tel) return this.yozXulosa(); this.u.holat.qadam = 'tel'; return this.klav(this.t('telefon_yubor'), { text: this.t('b_telefon'), request_contact: true }); }
  yozQator(x, uid) { const u = this.cfg.navbat.ustalar.find(k => k.id === uid); return { xizmat: esc(x.nom) + (x.narx ? ' · ' + pul(x.narx, this.til) : ''), usta: u && this.cfg.navbat.ustalar.length > 1 ? '\n' + esc(u.ism) : '' }; }
  yozXulosa() {
    const h = this.u.holat, x = this.xizmat(h?.x); if (!x || !h.a) return this.yoz(); h.qadam = 'ok';
    const q = this.yozQator(x, h.usta);
    return this.ekran(`${this.t('tekshiring')}\n\n<b>${kunNomi(kun(h.a), this.til)}, ${soat(h.a)}</b>\n${q.xizmat}${q.usta}\n📱 ${esc(this.u.tel)}`, [[this.tug('b_tasdiq', 'yok:' + h.kod)], [this.tug('b_ozgart', 'yr'), this.tug('b_bekor', 'm')]]);
  }
  async yozOk(kod) {
    const h = this.u.holat; if (h?.k !== 'yoz' || h.kod !== kod || !h.a) return this.eski();
    const x = this.xizmat(h.x); if (!x) return this.yoz();
    const a = h.a, b = a + x.daqiqa * 60e3, usta = h.usta, k = kun(a), v = { kun: kunNomi(k, this.til), soat: soat(a), ...this.yozQator(x, usta) };
    if (h.kochir) {
      const r = await this.o.vaqtKochir(h.kochir, this.u.id, { usta, a, b }); if (!r) return this.yozSoat(k, this.t('band'));
      this.holat(null); await this.ekran(this.t('kochdi', v), [[this.tug('b_yozilishlarim', 'ym')], this.orqa]); return this.egagaXabar(r, 'e_kochdi');
    }
    const oz = this.cfg.navbat.qolda ? 'yangi' : 'qabul';
    const r = await this.o.yozuvQosh({ tur: 'yozilish', odam: this.u.id, kod, holat: oz, summa: x.narx || 0, vaqt2: { usta, a, b }, data: { xizmat: x.nom, xid: x.id, narx: x.narx || 0, usta, ustaIsm: this.cfg.navbat.ustalar.find(u => u.id === usta)?.ism || '', a, b, tel: this.u.tel, ism: this.u.ism } });
    if (!r.ok) return this.yozSoat(k, this.t('band'));
    this.holat(null);
    await this.ekran(this.t(oz === 'qabul' ? 'yozildi' : 'yozuv_kut', v), [[this.tug('b_yozilishlarim', 'ym')], this.orqa], { tahrir: 'matn:yozildi' });
    return this.egagaIsh(r.id);
  }
  async faolYozuv() { return (await this.o.yozuvlar({ odam: this.u.id, tur: 'yozilish', holat: ['yangi', 'qabul'], soni: 20 })).filter(r => r.data.a > this.hozir).sort((a, b) => a.data.a - b.data.a).slice(0, 5); }
  async yozuvlarim() {
    this.holat(null); const r = await this.faolYozuv(); if (!r.length) return this.ekran(this.t('yozuv_yoq'), [[this.tug('b_yozilish', 'y')], this.orqa]);
    return this.ekran(r.map(x => `<b>${kunNomi(kun(x.data.a), this.til)}, ${soat(x.data.a)}</b>\n${esc(x.data.xizmat)}${x.data.ustaIsm && this.cfg.navbat.ustalar.length > 1 ? ' · ' + esc(x.data.ustaIsm) : ''}${x.holat === 'yangi' ? ' · ' + this.t('h_yangi') : ''}`).join('\n\n'),
      [...r.map(x => { const q = r.length > 1 ? ` ${soat(x.data.a)}` : ''; const a = this.tug('b_kochir', 'yc:' + x.id), b = this.tug('b_bekor', 'yb:' + x.id); a.text += q; b.text += q; return [a, b]; }), this.orqa]);
  }
  async yozBekor(id) {
    const r = (await this.faolYozuv()).find(x => x.id === id); if (!r || !await this.o.holatOzgart(id, ['yangi', 'qabul'], 'bekor')) return this.eski();
    await this.ekran(this.t('bekor_ok'), [[this.tug('b_yozilish', 'y')], this.orqa]); return this.egagaXabar(r, 'e_bekor');
  }
  async yozKochir(id) {
    const r = (await this.faolYozuv()).find(x => x.id === id); if (!r || !this.xizmat(r.data.xid)) return this.eski();
    this.holat('yoz', { x: r.data.xid, u: r.data.usta, kochir: id }); return this.yozKun();
  }

  // ---------- ariza ----------
  arizaSavol(ogoh) {
    const h = this.u.holat, f = this.cfg.ariza.maydonlar, m = f[h.i]; if (!m) return this.arizaXulosa();
    const text = (ogoh ? ogoh + '\n\n' : '') + `<b>${h.i + 1}/${f.length}</b> · ${esc(m.savol)}`, past = [], tahrir = 'maydon:' + m.id;
    if (h.i) past.push(this.tug('b_orqaga', 'ab')); if (m.ixtiyoriy) past.push(this.tug('b_otkaz', 'ao:' + h.i)); past.push(this.tug('b_bekor', 'm'));
    if (m.tur === 'tanlov') { const b = m.variantlar.map((v, i) => ({ text: kes(v, 40), callback_data: `at:${h.i}:${i}` })), q = [], n = m.variantlar.every(v => v.length < 14) ? 2 : 1; while (b.length) q.push(b.splice(0, n)); return this.ekran(text, [...q, past], { tahrir }); }
    if (m.tur === 'telefon') return this.klav(text + '\n' + this.t('telefon_yubor'), { text: this.t('b_telefon'), request_contact: true });
    if (m.tur === 'joylashuv') return this.klav(text + '\n' + this.t('maydon_joy'), { text: this.t('b_joylashuv'), request_location: true });
    return this.cb ? this.ekran(text, [past], { tahrir }) : this.yubor(text, [past], { _tahrir: tahrir });
  }
  async arizaJavob(m, s) {
    const h = this.u.holat, f = this.cfg.ariza.maydonlar[h.i]; if (!f) return this.arizaXulosa();
    let v = null, klav = false; const xato = k => this.arizaSavol('⚠️ ' + this.t(k, { n: 500 }));
    if (f.tur === 'tanlov') { const i = f.variantlar.findIndex(x => x.toLowerCase() === s.trim().toLowerCase()); if (i < 0) return xato('maydon_tanla'); v = f.variantlar[i]; }
    else if (f.tur === 'telefon') { v = await this.telOl(m, s); if (!v) return; }
    else if (f.tur === 'rasm') { if (!m.photo) return xato('maydon_rasm'); v = { rasm: m.photo.at(-1).file_id }; }
    else if (f.tur === 'joylashuv') { if (m.location) v = { lat: m.location.latitude, lon: m.location.longitude }; else if (s.trim().length > 3) v = { matn: kes(s.trim(), 300) }; else return xato('maydon_joy'); klav = true; }
    else if (f.tur === 'raqam') { const n = s.replace(/\s/g, '').replace(',', '.'); if (!/^-?\d{1,15}(\.\d+)?$/.test(n)) return xato('maydon_raqam'); v = n; }
    else { if (!s.trim() || s.startsWith('/')) return xato('maydon_matn'); if ([...s].length > 500) return xato('uzun'); v = s.trim(); }
    if (klav) await this.yubor(this.t('yozib_oldim'), { remove_keyboard: true });
    h.j[h.i] = v; h.i++; return this.arizaSavol();
  }
  arizaTanlov(i, n) { const h = this.u.holat, v = this.cfg.ariza.maydonlar[i]?.variantlar?.[n]; if (h?.k !== 'ar' || h.i !== i || v === undefined) return this.eski(); h.j[i] = v; h.i++; return this.arizaSavol(); }
  arizaOtkaz(i) { const h = this.u.holat; if (h?.k !== 'ar' || h.i !== i || !this.cfg.ariza.maydonlar[i]?.ixtiyoriy) return this.eski(); h.j[i] = null; h.i++; return this.arizaSavol(); }
  arizaMatn(q, til) { return q.map(x => `${esc(kes(x.savol, 60))}\n<b>${x.j === null || x.j === undefined ? '—' : x.j.rasm ? matn(this.cfg, 'rasm', til) : typeof x.j === 'object' ? this.joyMatn(x.j, til) : esc(x.j)}</b>`).join('\n'); }
  arizaQ() { const h = this.u.holat; return this.cfg.ariza.maydonlar.map((m, i) => ({ savol: m.savol, j: h.j[i] ?? null })); }
  arizaXulosa() { const h = this.u.holat; return this.ekran(`${this.t('tekshiring')}\n\n${kesHtml(this.arizaMatn(this.arizaQ(), this.til))}`, [[this.tug('b_yubor', 'aok:' + h.kod)], [this.tug('b_ozgart', 'a'), this.tug('b_bekor', 'm')]]); }
  async arizaOk(kod) {
    const h = this.u.holat; if (h?.k !== 'ar' || h.kod !== kod || h.i < this.cfg.ariza.maydonlar.length) return this.eski();
    const q = this.arizaQ(), r = await this.o.yozuvQosh({ tur: 'ariza', odam: this.u.id, kod, holat: 'yangi', summa: 0, data: { q, ism: this.u.ism, tel: this.cfg.ariza.maydonlar.some(m => m.tur === 'telefon') ? this.u.tel : null } });
    if (!r.ok) return this.menyu();
    this.holat(null); await this.ekran(this.t('ariza_ok', { id: r.id }), [this.orqa], { tahrir: 'matn:ariza_ok' });
    const chat = await this.o.xabarChati(); if (chat) for (const x of q) if (x.j?.rasm) try { await this.ctx.api('sendPhoto', { chat_id: chat, photo: x.j.rasm, caption: `#${r.id} · ${kes(x.savol, 100)}` }); } catch { }
    return this.egagaIsh(r.id);
  }

  // ---------- ega tomoni ----------
  karta(r) { return ishKartasi(this.cfg, r); }
  egaTug(r) { return egaTugmalari(this.cfg, r); }
  async egagaIsh(id) {
    const chat = await this.o.xabarChati(); if (!chat) return; const r = await this.o.yozuv(id);
    try { const m = await this.ctx.api('sendMessage', { chat_id: chat, text: this.karta(r), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: this.egaTug(r) } }); await this.o.xabarBogla(chat, m.message_id, r.odam); } catch { }
  }
  async egagaXabar(r, k) {
    const chat = await this.o.xabarChati(); if (!chat) return; const y = await this.o.yozuv(r.id);
    try { const m = await this.ctx.api('sendMessage', { chat_id: chat, text: `${this.te(k)}\n${this.karta(y)}`, parse_mode: 'HTML' }); await this.o.xabarBogla(chat, m.message_id, r.odam); } catch { }
  }
  async egaQaror(id, a) {
    this.til = this.cfg.egaTil || 'uz';
    if (!await this.o.rol(this.kim.id)) return this.javob(this.te('e_ruxsat'), true);
    const r = await qaror(this.ctx, id, a, this.kim.first_name || '');
    if (r?.xato) return this.javob(this.te('x_huquq'), true); if (!r) await this.javob(this.te('e_hal'), true);
    const y = r || await this.o.yozuv(id); if (!y) return;
    try { await this.ctx.api('editMessageText', { chat_id: this.msg.chat.id, message_id: this.msg.message_id, text: this.karta(y), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: this.egaTug(y) } }); } catch { }
  }
  async ulash(kod) {
    const r = await this.o.kodIshlat(kod, this.u); this.til = this.cfg.egaTil || 'uz';
    if (!r) return this.yubor(this.te('e_havola'));
    if (!this.u.til) this.u.til = this.cfg.tillar[0];
    return this.yubor(this.te(r === 'ega' ? 'e_ulandi' : 'e_xodim'), [this.orqa]);
  }
  async egaJavobi(m) {
    const odam = await this.o.xabarTop(m.chat.id, m.reply_to_message.message_id); if (!odam) return false;
    const ok = m.text ? await mijozgaYoz(this.ctx, odam, m.text) : false;
    await this.ctx.api('sendMessage', { chat_id: m.chat.id, text: this.te(ok ? 'e_ketdi' : 'e_ketmadi') }); return true;
  }
  async guruh() {
    const rol = await this.o.rol(this.kim.id); this.til = this.cfg.egaTil || 'uz';
    if (this.cb) { if (this.cb.data?.startsWith('d:')) { const [, a, b] = this.cb.data.split(':'); await this.egaQaror(+a, b); } return this.javob(); }
    const m = this.up.message; if (!rol || m.migrate_to_chat_id || m.new_chat_members || m.left_chat_member) return guruhNazorat(this, m);
    if (rol === 'ega' && /^\/shu_yerga/.test(m.text || '')) { await this.o.chatQoy(m.chat.id); return this.ctx.api('sendMessage', { chat_id: m.chat.id, text: this.te('e_guruh') }); }
    if (m.reply_to_message) await this.egaJavobi(m);
  }
  async chatga(m, s) {
    const matni = s || m.caption || '', f = m.photo?.at(-1)?.file_id; if (!matni && !f) return this.yubor(this.t('maydon_matn'));
    await this.o.chatQosh(this.u.id, 'mijoz', kes(matni, 2000), f); await this.yubor(this.t('chat_ketdi'), [this.orqa]);
    const chat = await this.o.xabarChati(); if (!chat) return;
    const bosh = this.te('e_savol', { ism: this.u.ism }) + '\n\n' + esc(kes(matni, 800)) + `\n\n<i>${this.te('e_javob')}</i>`;
    try { const x = await this.ctx.api(f ? 'sendPhoto' : 'sendMessage', { chat_id: chat, ...(f ? { photo: f, caption: bosh } : { text: bosh }), parse_mode: 'HTML' }); await this.o.xabarBogla(chat, x.message_id, this.u.id); } catch { }
  }
}
const kesHtml = s => { if (s.length <= 3500) return s; const q = s.slice(0, 3500).split('\n'); q.pop(); while (q.length && /<b>/.test(q.at(-1)) && !/<\/b>/.test(q.at(-1))) q.pop(); return q.join('\n') + '\n…'; };

export function ishKartasi(cfg, r) {
  const til = cfg.egaTil || 'uz', t = (k, v) => matn(cfg, k, til, v), d = r.data, S = Object.create(Suhbat.prototype); S.cfg = cfg; S.til = til;
  const q = [`${t('e_' + r.tur)} <b>#${r.id}</b>`, ''];
  if (r.tur === 'buyurtma') q.push(S.hisobMatn({ q: d.q, promo: d.promo, yet: d.yet, jami: d.jami }, til), '', d.olish === 'yet' ? '📍 ' + S.joyMatn(d.joy, til) : '🏬 ' + t('olib_ketadi'));
  if (r.tur === 'yozilish') q.push(`<b>${kunNomi(kun(d.a), til)}, ${soat(d.a)}</b>`, esc(d.xizmat) + (d.narx ? ' · ' + pul(d.narx, til) : ''), d.ustaIsm ? `${t('usta')}: ${esc(d.ustaIsm)}` : null);
  if (['ariza', 'elon', 'obuna'].includes(r.tur)) q.push(S.arizaMatn(d.q, til));
  q.push(`👤 ${esc(d.ism)}`); if (d.tel) q.push('📱 ' + esc(d.tel));
  if (r.holat !== 'yangi') q.push('', `<b>${t('h_' + r.holat)}</b>${r.kim ? `, ${soat(r.ozgardi)} · ${esc(r.kim)}` : ''}`);
  return kesHtml(q.filter(x => x !== null).join('\n'));
}
export function egaTugmalari(cfg, r) {
  const til = cfg.egaTil || 'uz', b = a => ({ text: matn(cfg, 'eb_' + a, til), callback_data: `d:${r.id}:${a}` });
  if (r.holat === 'yangi') return [[b('q'), b('r')]];
  if (r.holat === 'qabul' && ['elon', 'obuna'].includes(r.tur)) return [];
  if (r.holat === 'qabul') return r.tur === 'buyurtma' && r.data.olish === 'yet' ? [[b('y'), b('t')]] : [[b('t'), ...(r.tur === 'yozilish' ? [b('b')] : [])]];
  if (r.holat === 'yolda') return [[b('t')]];
  return [];
}
const OTISH = { q: [['yangi'], 'qabul'], r: [['yangi', 'tolov'], 'rad'], b: [['qabul'], 'rad'], y: [['qabul'], 'yolda'], t: [['qabul', 'yolda'], 'tugadi'] };
export async function qaror(ctx, id, a, kim) {
  const o = OTISH[a]; if (!o) return null;
  if (a === 'q') { const y = await ctx.ombor.yozuv(id); if (y?.holat === 'yangi' && ['elon', 'obuna'].includes(y.tur)) return kattaQabul(ctx, y, kim); }
  const r = await ctx.ombor.holatOzgart(id, o[0], o[1], kim); if (!r) return null;
  const u = await ctx.ombor.odam(r.odam), til = u?.til && ctx.cfg.tillar.includes(u.til) ? u.til : ctx.cfg.tillar[0], t = (k, v) => matn(ctx.cfg, k, til, v);
  if (!(r.tur === 'ariza' && a === 't')) try {
    let s = t('m_' + o[1], { id }); if (r.tur === 'yozilish' && a !== 't') s += `\n${kunNomi(kun(r.data.a), til)}, ${soat(r.data.a)}`;
    await ctx.api('sendMessage', { chat_id: r.odam, text: s, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: t(o[1] === 'rad' ? 'b_yoz' : 'b_menyu'), callback_data: o[1] === 'rad' ? 'chat' : 'm' }]] } });
  } catch { }
  return r;
}
export async function mijozgaYoz(ctx, odam, s) {
  const u = await ctx.ombor.odam(odam), til = u?.til || ctx.cfg.tillar[0];
  try { await ctx.api('sendMessage', { chat_id: odam, text: `💬 <b>${esc(ctx.cfg.nom)}</b>\n${esc(kes(s, 2000))}`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: matn(ctx.cfg, 'b_yoz', til), callback_data: 'chat' }]] } }); }
  catch { return false; }
  await ctx.ombor.chatQosh(odam, 'ega', kes(s, 2000)); return true;
}
// Vaqti kelgan ishlar: eslatma va to'lanmagan buyurtma
export async function vaqtli(ctx) {
  const h = ctx.hozir(), { cfg, ombor: o } = ctx, yubor = async (r, k, v) => { const u = await o.odam(r.odam), til = u?.til && cfg.tillar.includes(u.til) ? u.til : cfg.tillar[0]; try { await ctx.api('sendMessage', { chat_id: r.odam, text: matn(cfg, k, til, v), parse_mode: 'HTML', ...(r.tur === 'yozilish' ? { reply_markup: { inline_keyboard: [[{ text: matn(cfg, 'b_kochir', til), callback_data: 'yc:' + r.id }, { text: matn(cfg, 'b_bekor', til), callback_data: 'yb:' + r.id }]] } } : {}) }); } catch { } };
  for (const e of await o.eslVaqti(h)) { const u = await o.odam(e.odam), til = u?.til && cfg.tillar.includes(u.til) ? u.til : cfg.tillar[0]; if (cfg.qismlar.includes('bolimlar') && !u?.toxtatgan) try { if (e.matn.startsWith('\u0001')) { const b = cfg.bolimlar.find(x => x.id === e.matn.slice(1) && x.tur === 'ssen' && x.kunlik); if (b) { const t = (k, v) => matn(cfg, k, til, v), tug = (k, d) => ({ text: t(k), callback_data: d }); await ssenKunlik(ctx, b, e.odam, { o, t, tug, orqa: [tug('b_menyu', 'm')] }); } else await o.eslOchir(e.id, e.odam); continue; } await ctx.api('sendMessage', { chat_id: e.odam, text: '⏰ ' + esc(e.matn), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: matn(cfg, 'b_menyu', til), callback_data: 'm' }]] } }); } catch { } }
  await azolikVaqti(ctx);
  if (cfg.navbat?.eslatma !== false) for (const r of await o.yozuvlar({ tur: 'yozilish', holat: ['qabul'], adan: h, agacha: h + 864e5, soni: 500 })) {
    const e = r.data.esl || {}, q = r.data.a - h, v = { soat: soat(r.data.a), xizmat: esc(r.data.xizmat), usta: r.data.ustaIsm && cfg.navbat?.ustalar.length > 1 ? '\n' + esc(r.data.ustaIsm) : '' };
    if (q <= 36e5) { if (!e.s) { await o.dataQosh(r.id, { esl: { k: 1, s: 1 } }); if (q > 10 * 60e3 && r.data.a - r.vaqt > 2 * 36e5) await yubor(r, 'eslatma_soat', v); } }
    else if (!e.k && q > 20 * 36e5 && r.data.a - r.vaqt > 26 * 36e5) { await o.dataQosh(r.id, { esl: { k: 1 } }); await yubor(r, 'eslatma_kun', v); }
  }
  for (const r of await o.yozuvlar({ holat: ['tolov'], oldin: h - 3 * 36e5, soni: 200 })) if (await o.holatOzgart(r.id, ['tolov'], 'bekor')) await yubor(r, r.tur === 'obuna' ? 'v_otdi' : 'tolov_otdi', { id: r.id });
}
