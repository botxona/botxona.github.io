// To'rtta katta bo'lim: kod bilan fayl, yopiq kanalga obuna, guruh himoyasi, e'lon taxtasi. S - dvigateldagi suhbat
import { esc, kes, kun, pul } from './vosita.mjs';
import { taqiqTop, shakllar } from './taqiq.mjs';
import { matn } from './matn.mjs';
export const KATTA = ['fayl', 'vip', 'guruh', 'elon'];
const T = (text, d) => ({ text: kes(text, 60), callback_data: d }), bosh = b => `<b>${esc(b.nom)}</b>${b.matn ? '\n' + esc(b.matn) : ''}`;
const sana = ms => kun(ms).split('-').reverse().join('.'), UMR = 9e15, KUN = 864e5;
const bolimlar = (cfg, tur) => cfg.qismlar.includes('bolimlar') ? (cfg.bolimlar || []).filter(b => b.tur === tur) : [];
const tilOl = (cfg, u) => u?.til && cfg.tillar.includes(u.til) ? u.til : cfg.tillar[0];
async function egaga(ctx, k, v, tug) { const chat = await ctx.ombor.xabarChati(); if (chat) try { await ctx.api('sendMessage', { chat_id: chat, text: matn(ctx.cfg, k, ctx.cfg.egaTil || 'uz', v), parse_mode: 'HTML', ...(tug ? { reply_markup: { inline_keyboard: tug } } : {}) }); } catch { } }

// ---------- kod bilan fayl ----------
const YUB = { video: 'sendVideo', animation: 'sendAnimation', audio: 'sendAudio', voice: 'sendVoice', document: 'sendDocument', photo: 'sendPhoto' };
function media(m) {
  if (!m) return null; const tur = ['animation', 'video', 'audio', 'voice', 'document', 'photo'].find(k => k === 'photo' ? m.photo?.length : m[k]?.file_id); if (!tur) return null;
  const x = tur === 'photo' ? m.photo.at(-1) : m[tur]; return { tur, fid: x.file_id, nom: kes((m.caption || [x.performer, x.title].filter(Boolean).join(' - ') || x.file_name || '').replace(/\s+/g, ' ').trim(), 300) };
}
export const kodToza = s => { const k = String(s || '').trim().toLowerCase().replace(/[‘’ʻʼ`]/g, "'").replace(/\s+/g, ' '); return k && k.length <= 40 && !k.startsWith('/') ? k : ''; };
async function faylYubor(S, b, f) {
  const tug = [...(S.ega ? [[S.tug('z_ochir', `zd:${b.id}:${f.id}`), ...(S.ctx.username ? [{ text: S.t('f_havola'), url: `https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${S.ctx.username}?start=f_${b.id}_${f.id}`)}` }] : [])]] : []), [T(b.nom, 'z:' + b.id)], S.orqa];
  try { await S.ctx.api(YUB[f.tur], { chat_id: S.u.id, [f.tur]: f.fid, caption: f.nom || f.kod, ...(b.himoya && !S.ega ? { protect_content: true } : {}), reply_markup: { inline_keyboard: tug } }); await S.o.sanaQosh(`fk:${f.id}`); }
  catch (e) { if (e.code === 403) throw e; return S.yubor(S.t('f_xato'), [S.orqa]); }
}
async function faylRoyxat(S, b, s) {
  const n = await S.o.faylSoni(b.id), jami = Math.max(1, Math.ceil(n / 10)); s = Math.min(Math.max(0, s || 0), jami - 1); const q = await S.o.faylRoyxat(b.id, s * 10, 10);
  return S.ekran(`${bosh(b)}\n\n${n ? S.t('f_jami', { n }) : S.t('z_bosh')}`, [...q.map(f => [T(`${f.kod} · ${f.nom || f.tur}`, `zf:${b.id}:${f.id}`)]), ...(jami > 1 ? [[T(s ? '‹' : ' ', s ? `zl:${b.id}:${s - 1}` : 'x'), T(`${s + 1}/${jami}`, 'x'), T(s < jami - 1 ? '›' : ' ', s < jami - 1 ? `zl:${b.id}:${s + 1}` : 'x')]] : []), [S.tug('b_orqaga', 'z:' + b.id)], S.orqa]);
}
async function faylYoz(S, b, s, m) {
  const h = S.u.holat;
  if (h.yuk && S.ega) {
    const f = media(m), tug = [[S.tug('f_tugat', 'z:' + b.id)]]; h.vaqt = S.hozir;
    if (f) { if (taqiqTop(f.nom)) return S.yubor(S.t('z_taqiq'), tug); if (await S.o.faylSoni(b.id) >= 5000) return S.yubor(S.t('z_kop'), tug); const r = await S.o.faylQosh(b.id, f); h.oxir = r.id; return S.yubor(S.t('f_saqlandi', { k: r.kod, s: f.nom || f.tur }), tug); }
    if (s && h.oxir) { const k = kodToza(s); if (!k) return S.yubor(S.t('f_kodxato'), tug); return S.yubor(S.t(await S.o.faylKod(b.id, h.oxir, k) ? 'f_kodok' : 'f_kodband', { k }), tug); }
    return S.yubor(S.t('f_yukla'), tug);
  }
  if (!s) return S.yubor(S.t('f_yoz'), [S.orqa]);
  const f = await S.o.faylTop(b.id, kodToza(s)); if (f) return faylYubor(S, b, f);
  if (b.ochiq && s.trim().length >= 3) { const q = await S.o.faylQidir(b.id, kodToza(s)); if (q.length) return S.yubor(S.t('f_topildi'), [...q.map(x => [T(x.nom || x.kod, `zf:${b.id}:${x.id}`)]), S.orqa]); }
  return S.yubor(S.t('f_yoq'), [S.orqa]);
}
// Kodni bo'limni ochmasdan yozsa ham topiladi
export async function kodBilan(S, s) { const k = kodToza(s); if (!k) return false; for (const b of bolimlar(S.cfg, 'fayl')) { const f = await S.o.faylTop(b.id, k); if (f) { S.ega = await S.o.rol(S.u.id) === 'ega'; await faylYubor(S, b, f); return true; } } return false; }
export async function havolaBilan(S) { const [bid, id] = S.u.fk || []; S.u.fk = null; const b = bolimlar(S.cfg, 'fayl').find(x => x.id === bid), f = b && await S.o.faylId(bid, +id); if (f) await faylYubor(S, b, f); }

// ---------- kanal va guruhlarni ulash ----------
const ulan = (o, id) => o.kv('ulan:' + id);
const RUX = { vip: 'invite_users+restrict_members', elon: 'post_messages', guruh: 'delete_messages+restrict_members' };
const qoshUrl = (S, tur) => S.ctx.username ? [[{ text: S.t(tur === 'guruh' ? 'x_guruhga' : 'x_kanalga'), url: `https://t.me/${S.ctx.username}?${tur === 'guruh' ? 'startgroup' : 'startchannel'}&admin=${RUX[tur]}` }]] : [];
async function ulashKor(S, b) { const q = (await S.o.kvlar('xona:')).filter(x => x.v.admin && (b.tur === 'vip' || x.v.tur === 'channel')); return S.ekran(S.t('x_qanday'), [...q.slice(0, 20).map(x => [T('📢 ' + x.v.nom, `zu:${b.id}:${x.k.slice(5)}`)]), ...qoshUrl(S, b.tur), [S.tug('b_orqaga', 'z:' + b.id)]]); }
const egaQator = async (S, b) => { const u = await ulan(S.o, b.id); return { u, matn: S.ega ? '\n\n' + (u ? S.t('x_ulangan', { s: u.nom }) : S.t('x_ulanmagan')) : '', tug: S.ega ? [[S.tug(u ? 'x_almash' : 'x_ula', 'zu:' + b.id)]] : [] }; };
// Bot kanal yoki guruhga qo'shilganda. Faqat bot egasi qo'shgani hisobga olinadi
export async function xonaOzgardi(ctx, c) {
  const o = ctx.ombor, k = 'xona:' + c.chat.id, st = c.new_chat_member, bor = await o.kv(k), ega = await o.rol(c.from.id) === 'ega';
  if (['left', 'kicked'].includes(st.status)) { await o.kvQoy(k, null); for (const x of await o.kvlar('ulan:')) if (x.v.chat === c.chat.id) { await o.kvQoy(x.k, null); await egaga(ctx, 'x_uzildi', { s: x.v.nom }); } return; }
  if (!ega && !bor) return; const admin = st.status === 'administrator', nom = kes(c.chat.title || String(c.chat.id), 60), tur = c.chat.type; await o.kvQoy(k, { nom, tur, admin });
  if (tur === 'channel' && admin) for (const b of [...bolimlar(ctx.cfg, 'vip'), ...bolimlar(ctx.cfg, 'elon')]) { if (await ulan(o, b.id)) continue; await o.kvQoy('ulan:' + b.id, { chat: c.chat.id, nom }); await egaga(ctx, 'x_ulandi', { s: nom, b: b.nom }); }
  if (tur !== 'channel' && bolimlar(ctx.cfg, 'guruh').length && !(bor?.admin && admin)) await egaga(ctx, admin ? 'g_yoqildi' : 'g_admin', { s: nom });
}

// ---------- yopiq kanalga pullik obuna ----------
const usul = (b, t) => [...(t.narx && b.karta ? ['k'] : []), ...(t.yulduz ? ['y'] : [])];
export const vipKam = b => !b.tariflar?.length || b.tariflar.some(t => !usul(b, t).length);
async function vipKor(S, b) {
  const a = await S.o.azolik(b.id, S.u.id), faol = a && a.gacha > S.hozir, e = await egaQator(S, b);
  return S.ekran(`${bosh(b)}${faol ? '\n\n' + S.t(a.gacha >= UMR ? 'v_umr' : 'v_faol', { s: sana(Math.min(a.gacha, 4e12)) }) : ''}${e.matn}`, [...(faol ? [[S.tug('v_kir', `zv:${b.id}`)]] : []), ...b.tariflar.map((t, i) => [T(`${t.nom} · ${t.narx ? pul(t.narx, S.til) : t.yulduz + ' ⭐'}`, `zp:${b.id}:${i}`)]), ...e.tug, S.orqa]);
}
async function vipTanla(S, b, i, u) {
  const t = b.tariflar[i]; if (!t) return S.eski(); const nam = S.ctx.namuna, kanal = await ulan(S.o, b.id), q = usul(b, t);
  if (!nam && (!kanal || !q.length)) return S.ekran(S.t('v_yopiq'), [[S.tug('b_yoz', 'chat')], S.orqa]);
  if (!u && q.length > 1) return S.ekran(`<b>${esc(t.nom)}</b>\n${S.t('v_usul')}`, [[T(`💳 ${pul(t.narx, S.til)}`, `zp:${b.id}:${i}:k`)], [T(`⭐ ${t.yulduz}`, `zp:${b.id}:${i}:y`)], [S.tug('b_orqaga', 'z:' + b.id)]]);
  if (!u) u = q[0] || 'k'; if (!nam && !q.includes(u)) return S.eski();
  if (u === 'y') return S.ctx.api('sendInvoice', { chat_id: S.u.id, title: kes(b.nom, 32), description: kes(`${t.nom}. ${b.matn}`, 255), payload: `v:${b.id}:${t.kun}:${t.yulduz}`, provider_token: '', currency: 'XTR', prices: [{ label: kes(t.nom, 32), amount: t.yulduz }] });
  for (const r of await S.o.yozuvlar({ odam: S.u.id, tur: 'obuna', holat: ['tolov'], soni: 5 })) await S.o.holatOzgart(r.id, ['tolov'], 'bekor');
  const r = await S.o.yozuvQosh({ tur: 'obuna', odam: S.u.id, kod: S.id(), holat: 'tolov', summa: t.narx, data: { bid: b.id, kun: t.kun, ism: S.u.ism, q: [{ savol: b.nom, j: `${t.nom} · ${pul(t.narx, S.cfg.egaTil)}` }] } });
  return S.ekran(S.t('v_tolang', { s: pul(t.narx, S.til), karta: (b.karta || '0000000000000000').replace(/(\d{4})(?=\d)/g, '$1 '), ega: b.kartaEga || '' }), [S.orqa]);
}
// Kirish havolasi so'rov bilan ishlaydi: havola boshqaga berilsa ham bot faqat to'lagan odamni kiritadi
async function kirish(ctx, chat, odam) {
  try { const a = await ctx.api('getChatMember', { chat_id: chat, user_id: odam }); if (['member', 'administrator', 'creator'].includes(a?.status) || (a?.status === 'restricted' && a.is_member)) return ''; if (a?.status === 'kicked') await ctx.api('unbanChatMember', { chat_id: chat, user_id: odam, only_if_banned: true }); } catch { }
  return (await ctx.api('createChatInviteLink', { chat_id: chat, creates_join_request: true, expire_date: Math.floor((ctx.hozir() + 7 * KUN) / 1000), name: 'Botxona ' + odam })).invite_link;
}
async function azoBer(ctx, bid, chat, odam, kunlar) { const a = await ctx.ombor.azolik(bid, odam), h = ctx.hozir(), gacha = kunlar && !(a?.gacha >= UMR) ? Math.max(h, a?.gacha || 0) + kunlar * KUN : UMR; await ctx.ombor.azoQoy({ bolim: bid, odam, chat, gacha, ogoh: gacha - h <= 3 * KUN ? 1 : 0 }); return gacha; }
async function azoAyt(ctx, bid, odam, gacha, url) {
  const u = await ctx.ombor.odam(odam), til = tilOl(ctx.cfg, u), t = (k, v) => matn(ctx.cfg, k, til, v);
  await ctx.api('sendMessage', { chat_id: odam, text: `${t(gacha >= UMR ? 'v_umr' : 'v_faol', { s: sana(Math.min(gacha, 4e12)) })}${url ? '\n' + t('v_kirish') : ''}`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [...(url ? [[{ text: t('v_kir'), url }]] : []), [{ text: t('b_menyu'), callback_data: 'm' }]] } });
}
export async function qoshilish(ctx, r) { const q = await ctx.ombor.azoChat(r.chat.id, r.from.id); if (q && q.gacha > ctx.hozir()) try { await ctx.api('approveChatJoinRequest', { chat_id: r.chat.id, user_id: r.from.id }); } catch { } }
const chekPayload = async (ctx, p) => { const m = String(p).match(/^v:([a-z0-9]{1,12}):(\d+):(\d+)$/), b = m && bolimlar(ctx.cfg, 'vip').find(x => x.id === m[1]), u = b && await ulan(ctx.ombor, b.id); return { m, b, u, tarif: b?.tariflar.find(t => t.kun === +m[2] && t.yulduz === +m[3]) }; };
export async function tolovOldi(ctx, q) { const x = await chekPayload(ctx, q.invoice_payload), ok = !!(x.u && x.tarif && q.currency === 'XTR' && q.total_amount === x.tarif.yulduz); return ctx.api('answerPreCheckoutQuery', { pre_checkout_query_id: q.id, ok, ...(ok ? {} : { error_message: matn(ctx.cfg, 'v_yopiq', ctx.cfg.tillar[0]) }) }); }
export async function tolandi(S, p) {
  const m = String(p.invoice_payload).match(/^v:([a-z0-9]{1,12}):(\d+):/); if (!m) return; const b = bolimlar(S.cfg, 'vip').find(x => x.id === m[1]), u = await ulan(S.o, m[1]);
  const r = await S.o.yozuvQosh({ tur: 'obuna', odam: S.u.id, kod: 's' + p.telegram_payment_charge_id, holat: 'qabul', summa: 0, data: { bid: m[1], kun: +m[2], ism: S.u.ism, q: [{ savol: b?.nom || 'Obuna', j: `${p.total_amount} ⭐` }] } }); if (r.dup) return;
  const g = await azoBer(S.ctx, m[1], u?.chat || 0, S.u.id, +m[2]); await S.egagaIsh(r.id); let url = ''; try { if (!u) throw 0; url = await kirish(S.ctx, u.chat, S.u.id); } catch { await egaga(S.ctx, 'x_huquq', { s: u?.nom || b?.nom || '' }); await S.yubor(S.t('v_kechik'), [[S.tug('b_yoz', 'chat')], S.orqa]); return; } return azoAyt(S.ctx, m[1], S.u.id, g, url);
}

// ---------- e'lon ----------
async function elonYoz(S, b, s, m) {
  const matni = String(s || m?.caption || '').trim(), f = m?.photo?.at(-1)?.file_id || null; if (matni.length < 10) return S.yubor(S.t('l_yoz'), [S.orqa]); if (taqiqTop(matni)) return S.yubor(S.t('z_taqiq'), [S.orqa]);
  const h = S.u.holat; h.x = { s: kes(matni, 800), f }; h.kod = S.id(); h.vaqt = S.hozir; const tug = [[S.tug('b_yubor', `zj:${b.id}:${h.kod}`), S.tug('b_ozgart', 'z:' + b.id)], S.orqa], t = `${S.t('l_tek')}\n\n${esc(h.x.s)}`;
  return f ? S.ctx.api('sendPhoto', { chat_id: S.u.id, photo: f, caption: t, parse_mode: 'HTML', reply_markup: { inline_keyboard: tug } }) : S.yubor(t, tug);
}
async function elonOk(S, b, kod) {
  const h = S.u.holat; if (h?.k !== 'z' || h.b !== b.id || !h.x || h.kod !== kod) return S.eski(); if ((await S.o.yozuvlar({ odam: S.u.id, tur: 'elon', holat: ['yangi'], soni: 5 })).length >= 3) return S.javob(S.t('l_kop'), true);
  const r = await S.o.yozuvQosh({ tur: 'elon', odam: S.u.id, kod, holat: 'yangi', data: { bid: b.id, ism: S.u.ism, un: S.u.username, q: [{ savol: b.nom, j: h.x.s }, ...(h.x.f ? [{ savol: S.te('rasm'), j: { rasm: h.x.f } }] : [])] } }), f = h.x.f; S.holat(null); await S.ekran(S.t('l_ketdi'), [S.orqa]); if (r.dup) return;
  const chat = f && await S.o.xabarChati(); if (chat) try { await S.ctx.api('sendPhoto', { chat_id: chat, photo: f, caption: '#' + r.id }); } catch { } return S.egagaIsh(r.id);
}
async function elonChiqar(ctx, r) {
  const u = await ulan(ctx.ombor, r.data.bid); if (!u) return null; const f = r.data.q.find(x => x.j?.rasm)?.j.rasm, til = ctx.cfg.tillar[0], t = `${esc(r.data.q[0].j)}\n\n👤 ${r.data.un ? '@' + esc(r.data.un) : `<a href="tg://user?id=${r.odam}">${esc(r.data.ism)}</a>`}`, x = { chat_id: u.chat, parse_mode: 'HTML', ...(ctx.username ? { reply_markup: { inline_keyboard: [[{ text: matn(ctx.cfg, 'l_ber', til), url: `https://t.me/${ctx.username}` }]] } } : {}) };
  return f ? ctx.api('sendPhoto', { ...x, photo: f, caption: t }) : ctx.api('sendMessage', { ...x, text: t });
}
// Ega "Qabul" bosganda. Kanalga ulanmagan yoki huquq yetmasa ish "yangi" holatida qoladi: { xato: 'kanal' }
export async function kattaQabul(ctx, r, kim) {
  const o = ctx.ombor, nam = ctx.namuna;
  if (r.tur === 'obuna') { const u = nam ? { chat: 1 } : await ulan(o, r.data.bid); let url; try { if (!u) throw 0; url = nam ? 'https://t.me/' : await kirish(ctx, u.chat, r.odam); } catch { return { xato: 'kanal' }; } const y = await o.holatOzgart(r.id, ['yangi'], 'qabul', kim); if (!y) return null; const g = await azoBer(ctx, r.data.bid, u.chat, r.odam, r.data.kun); try { await azoAyt(ctx, r.data.bid, r.odam, g, url); } catch { } return y; }
  const y = await o.holatOzgart(r.id, ['yangi'], 'qabul', kim); if (!y) return null; try { if (!nam && !await elonChiqar(ctx, y)) throw 0; } catch { await o.holatOzgart(r.id, ['qabul'], 'yangi'); return { xato: 'kanal' }; }
  const til = tilOl(ctx.cfg, await o.odam(r.odam)); try { await ctx.api('sendMessage', { chat_id: r.odam, text: matn(ctx.cfg, 'l_chiqdi', til), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: matn(ctx.cfg, 'b_menyu', til), callback_data: 'm' }]] } }); } catch { } return y;
}
// Muddati tugaganlar chiqariladi, 2 kun oldin ogohlantiriladi
export async function azolikVaqti(ctx) {
  const h = ctx.hozir(), o = ctx.ombor;
  for (const a of await o.azoVaqti(h + 2 * KUN)) {
    const til = tilOl(ctx.cfg, await o.odam(a.odam)), bor = bolimlar(ctx.cfg, 'vip').some(b => b.id === a.bolim), ayt = async k => { try { await ctx.api('sendMessage', { chat_id: a.odam, text: matn(ctx.cfg, k, til, { s: sana(a.gacha) }), parse_mode: 'HTML', ...(bor ? { reply_markup: { inline_keyboard: [[{ text: matn(ctx.cfg, 'v_uzaytir', til), callback_data: 'z:' + a.bolim }]] } } : {}) }); } catch { } };
    if (a.gacha > h) { if (!a.ogoh) { await o.azoQoy({ ...a, ogoh: 1 }); if (bor) await ayt('v_tugayapti'); } continue; }
    try { await ctx.api('banChatMember', { chat_id: a.chat, user_id: a.odam }); try { await ctx.api('unbanChatMember', { chat_id: a.chat, user_id: a.odam, only_if_banned: true }); } catch { } }
    catch (e) { if (!e.code || e.code === 429 || e.code >= 500) continue; const u = await o.odam(a.odam); await egaga(ctx, 'v_chiqmadi', { ism: (u?.ism || a.odam) + (u?.username ? ' @' + u.username : '') }); }
    await o.azoOchir(a.bolim, a.odam); await ayt('v_tugadi');
  }
}

// ---------- guruh himoyasi ----------
// Haqorat so'zlar. Faqat aniq ildizlar: oddiy so'z tasodifan tushib qolmasin (sinovda tekshiriladi)
const SK = new RegExp("(?<![\\p{L}\\p{N}'])(?:(?:на|по|о|а|ни|за)?ху[йиеёя](?!л[аио])\\p{L}*|(?:рас|с|за|от|вы|пере|на|о)?пи[зс]д\\p{L}*|(?:за|вы|у|на|разъ?|съ?|до|долбо|далба)?[её]б(?:ат|ан|ал|уч|ну|л[аои]|ё|ы)\\p{L}*|бля(?:д\\p{L}*|т[ьи]?|ха)?|сук[аиу]|сучк\\p{L}*|муда[кч]\\p{L}*|гандон\\p{L}*|пид[оа]р\\p{L}*|шлюх\\p{L}*|blya(?:[td]\\p{L}*|xa|ha)?|suka(?:lar)?|xuy(?:nya|esos|ila)?|pizd\\p{L}*|yeb(?:at|an|uch)\\p{L}*|gandon\\p{L}*|pid[oa]ras\\p{L}*|dalba?yob\\p{L}*|jalab(?!\\s+qil)\\p{L}*|жалаб(?!\\s+қил)\\p{L}*|қанжиқ\\p{L}*|qanjiq\\p{L}*|harom[iy](?!lik)\\p{L}*|siktir\\p{L}*|sik(?:aman|ay|ib|ish)\\p{L}*|qo'?toq\\p{L}*|қўтоқ\\p{L}*|onangni\\s+(?:sik|em)\\p{L}*|fuck\\p{L}*|motherfuck\\p{L}*|bitch(?:es)?|assholes?|bullshit|shit)(?![\\p{L}\\p{N}])", 'iu');
export const sokinish = s => shakllar(s).some(x => SK.test(x));
export function guruhTekshir(b, m) {
  const s = m.text || m.caption || '', f = m.forward_origin; if (b.reklama && (f?.type === 'channel' || m.forward_from_chat?.type === 'channel')) return 'reklama';
  if (b.havola) { const q = [...(m.entities || []), ...(m.caption_entities || [])].filter(e => e.type === 'url' || e.type === 'text_link').map(e => e.url || s.slice(e.offset, e.offset + e.length)); q.push(...(s.match(/(?:https?:\/\/|www\.|t\.me\/|telegram\.me\/)\S+/gi) || [])); for (const l of m.reply_markup?.inline_keyboard?.flat() || []) if (l.url) q.push(l.url); if (q.some(x => { const y = x.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, ''), host = y.split(/[/?#:]/)[0]; return !b.ruxsat.some(r => r.includes('/') ? y === r || y.startsWith(r + '/') || y.startsWith(r + '?') : host === r || host.endsWith('.' + r)); })) return 'havola'; }
  if (s) { if (b.sokin && sokinish(s)) return 'sokin'; if (b.sozlar.length) { const q = shakllar(s); if (b.sozlar.some(w => shakllar(w).some(y => q.some(z => (' ' + z.replace(/[^\p{L}\p{N}']+/gu, ' ')).includes(' ' + y))))) return 'soz'; } }
  return null;
}
export async function guruhNazorat(S, m) {
  const b = bolimlar(S.cfg, 'guruh')[0], o = S.o, chat = m.chat.id; if (!b) return; const x = await o.kv('xona:' + chat);
  if (m.migrate_to_chat_id) { if (x) { await o.kvQoy('xona:' + m.migrate_to_chat_id, x); await o.kvQoy('xona:' + chat, null); } return; } if (!x) return;
  const api = async (k, p) => { try { return await S.ctx.api(k, { chat_id: chat, ...p }); } catch { return null; } }, t = (k, v) => matn(S.cfg, k, S.cfg.tillar[0], v);
  const ayt = async s => { const old = await o.kv('gx:' + chat); if (old) await api('deleteMessage', { message_id: old }); const r = await api('sendMessage', { text: s, parse_mode: 'HTML' }); await o.kvQoy('gx:' + chat, r?.message_id || null); };
  if (m.new_chat_members || m.left_chat_member) { if (b.kirdi) await api('deleteMessage', { message_id: m.message_id }); const k = (m.new_chat_members || []).filter(u => !u.is_bot).slice(0, 3); if (k.length && b.salom) await ayt(esc(b.salom).replace(/\{ism\}/g, esc(kes(k.map(u => u.first_name).join(', '), 80)))); return; }
  if (m.is_automatic_forward || m.sender_chat?.id === chat) return; const sabab = guruhTekshir(b, m); if (!sabab) return;
  if (!m.sender_chat) { let a; try { a = await S.ctx.api('getChatMember', { chat_id: chat, user_id: m.from.id }); } catch { return; } if (['creator', 'administrator'].includes(a?.status)) return; }
  if (!await api('deleteMessage', { message_id: m.message_id })) { const k = kun(S.hozir); if (await o.kv('go:' + chat) !== k) { await o.kvQoy('go:' + chat, k); await egaga(S.ctx, 'g_admin', { s: x.nom }); } return; }
  await o.sanaQosh('gs:' + kun(S.hozir).slice(0, 7)); if (m.sender_chat || m.from.is_bot) return;
  const wk = `gw:${chat}:${m.from.id}`, w = await o.kv(wk), n = (w && S.hozir - w.v < 7 * KUN ? w.n : 0) + 1, ism = kes(m.from.first_name || '?', 40);
  if (n >= b.ogoh && await api('restrictChatMember', { user_id: m.from.id, permissions: { can_send_messages: false }, until_date: Math.floor((S.hozir + KUN) / 1000) })) { await o.kvQoy(wk, null); return ayt(t('g_jim', { ism })); }
  await o.kvQoy(wk, { n, v: S.hozir }); return ayt(t('g_ogoh', { ism, s: t('gs_' + sabab), n: Math.min(n, b.ogoh), m: b.ogoh }));
}
async function guruhKor(S, b) {
  if (!S.ega && !S.ctx.namuna) return S.eski(); S.holat('z', { b: b.id }); const q = (await S.o.kvlar('xona:')).filter(x => x.v.tur !== 'channel'), n = await S.o.ishlatilgan('gs:' + kun(S.hozir).slice(0, 7));
  const ish = ['havola', 'reklama', 'sokin'].filter(k => b[k]).map(k => '✓ ' + S.t('gs_' + k)); if (b.sozlar.length) ish.push('✓ ' + S.t('gs_soz'));
  return S.ekran(`${bosh(b)}\n\n${ish.join('\n')}\n\n${q.length ? q.slice(0, 15).map(x => `${x.v.admin ? '🟢' : '⚠️'} ${esc(x.v.nom)}`).join('\n') : S.t('g_yoq')}${n ? '\n' + S.t('g_son', { n }) : ''}\n\n${S.t('g_sina')}`, [...qoshUrl(S, 'guruh'), S.orqa]);
}

// ---------- umumiy eshik ----------
export async function kattaBos(S, k, b, x, y) {
  S.ega = await S.o.rol(S.u.id) === 'ega';
  if (k === 'z') { if (b.tur === 'vip') return vipKor(S, b); if (b.tur === 'guruh') return guruhKor(S, b); S.holat('z', { b: b.id }); if (b.tur === 'elon') { const e = await egaQator(S, b); return S.ekran(`${bosh(b)}\n\n${S.t('l_yoz')}${e.matn}`, [...e.tug, S.orqa]); }
    const n = await S.o.faylSoni(b.id); return S.ekran(`${bosh(b)}\n\n${S.t(n || !S.ega ? 'f_yoz' : 'f_birinchi')}`, [...((S.ega || b.ochiq) && n ? [[S.tug('f_royxat', `zl:${b.id}:0`)]] : []), ...(S.ega ? [[S.tug('f_qosh', 'zy:' + b.id)]] : []), S.orqa]); }
  if (b.tur === 'fayl') {
    if (k === 'zy' && S.ega) { S.holat('z', { b: b.id, yuk: 1 }); return S.ekran(S.t('f_yukla'), [[S.tug('b_orqaga', 'z:' + b.id)]]); }
    if (k === 'zl' && (S.ega || b.ochiq)) return faylRoyxat(S, b, +x);
    if (k === 'zf' && (S.ega || b.ochiq)) { const f = await S.o.faylId(b.id, +x); return f ? faylYubor(S, b, f) : S.eski(); }
    if (k === 'zd' && S.ega) { await S.o.faylOchir(b.id, +x); return faylRoyxat(S, b, 0); }
  }
  if (k === 'zu' && S.ega && (b.tur === 'vip' || b.tur === 'elon')) { if (!x) return ulashKor(S, b); const r = await S.o.kv('xona:' + x); if (!r?.admin) return S.eski(); await S.o.kvQoy('ulan:' + b.id, { chat: +x, nom: r.nom }); return kattaBos(S, 'z', b); }
  if (b.tur === 'vip') {
    if (k === 'zp') return vipTanla(S, b, +x, y);
    if (k === 'zv') { const a = await S.o.azolik(b.id, S.u.id); if (!a || a.gacha <= S.hozir) return vipKor(S, b); try { const u = await kirish(S.ctx, a.chat, S.u.id); return S.ekran(S.t(u ? 'v_kirish' : 'v_ichida'), [...(u ? [[{ text: S.t('v_kir'), url: u }]] : []), S.orqa]); } catch { return S.ekran(S.t('v_kechik'), [[S.tug('b_yoz', 'chat')], S.orqa]); } }
  }
  if (b.tur === 'elon' && k === 'zj') return elonOk(S, b, x);
  return S.eski();
}
export async function kattaYoz(S, b, s, m) {
  S.ega = await S.o.rol(S.u.id) === 'ega'; if (b.tur === 'fayl') return faylYoz(S, b, s, m); if (b.tur === 'elon') return elonYoz(S, b, s, m);
  if (b.tur === 'guruh' && (S.ega || S.ctx.namuna)) { const r = guruhTekshir(b, m || { text: s }); return S.yubor(r ? S.t('g_ochir', { s: S.t('gs_' + r) }) : S.t('g_qoldir'), [S.orqa]); } return S.menyu();
}
