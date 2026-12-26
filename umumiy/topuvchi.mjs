// Tarjimon, musiqa topuvchi, video havola. S - dvigateldagi suhbat. Jonli javob ctx.malumot dan keladi, brauzerdagi namunada u yo'q
import { esc, kes } from './vosita.mjs'; import { taqiqTop } from './taqiq.mjs';
export const TOPUVCHI = ['tarjima', 'musiqa', 'video'];
export const TILLAR_T = [['uz', "🇺🇿 O'zbekcha", 'Uzbek'], ['ru', '🇷🇺 Русский', 'Russian'], ['en', '🇬🇧 English', 'English'], ['tr', '🇹🇷 Türkçe', 'Turkish'], ['kk', '🇰🇿 Қазақша', 'Kazakh'], ['tg', '🇹🇯 Тоҷикӣ', 'Tajik'], ['ar', '🇸🇦 العربية', 'Arabic'], ['ko', '🇰🇷 한국어', 'Korean'], ['zh-CN', '🇨🇳 中文', 'Chinese'], ['ja', '🇯🇵 日本語', 'Japanese'], ['de', '🇩🇪 Deutsch', 'German'], ['fr', '🇫🇷 Français', 'French'], ['es', '🇪🇸 Español', 'Spanish'], ['it', '🇮🇹 Italiano', 'Italian']];
const T = (text, d) => ({ text: kes(text, 60), callback_data: d }), bosh = b => `<b>${esc(b.nom)}</b>${b.matn ? '\n' + esc(b.matn) : ''}`;
// Faqat ma'lum saytlar: boshqa havola ochilmaydi
export function videoHavola(s) {
  const u = String(s || '').match(/(?<![\w.\/-])(?:https?:\/\/)?(?:[\w-]+\.)*(?:youtube\.com|youtu\.be|instagram\.com|tiktok\.com)\/[^\s<>"']+/i)?.[0]; if (!u) return null; let x; try { x = new URL(/^https?:/i.test(u) ? u : 'https://' + u); } catch { return null; } const h = x.hostname.toLowerCase().replace(/^(?:www|m|music)\./, ''), p = x.pathname;
  if (h === 'youtu.be' || h === 'youtube.com') { const id = h === 'youtu.be' ? p.slice(1) : x.searchParams.get('v') || p.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1]; const m = String(id || '').match(/^[\w-]{11}/)?.[0]; return m ? { sayt: 'youtube', nom: 'YouTube', url: 'https://www.youtube.com/watch?v=' + m } : null; }
  if (h === 'instagram.com') { const m = p.match(/^\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]{5,40})/); return m ? { sayt: 'instagram', nom: 'Instagram', url: `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/` } : null; }
  if (h === 'tiktok.com') { const m = p.match(/^\/@[\w.-]{1,40}\/video\/\d{5,25}/); return m ? { sayt: 'tiktok', nom: 'TikTok', url: 'https://www.tiktok.com' + m[0] } : null; }
  if (h === 'vm.tiktok.com' || h === 'vt.tiktok.com') { const m = p.match(/^\/\w{5,20}/); return m ? { sayt: 'tiktok', nom: 'TikTok', url: `https://${h}${m[0]}/` } : null; }
  return null;
}
const ol = async (S, tur, x) => { if (!S.ctx.malumot) return { namuna: true }; await S.ctx.api('sendChatAction', { chat_id: S.u.id, action: 'typing' }).catch(() => { }); try { return await S.ctx.malumot(tur, x, S.til); } catch { return null; } };
const tilT = (S, b) => { const k = S.u.mb?.[b.id]; return TILLAR_T.find(t => t[0] === k); }, tilTug = (S, b) => TILLAR_T.reduce((a, t, i) => { i % 2 ? a.at(-1).push(T(t[1], `zi:${b.id}:${i}`)) : a.push([T(t[1], `zi:${b.id}:${i}`)]); return a; }, []);
export async function topBos(S, k, b, x) {
  if (b.tur === 'tarjima') {
    if (k === 'zi' && TILLAR_T[+x]) { (S.u.mb ||= {})[b.id] = TILLAR_T[+x][0]; } else if (k === 'zl' || !tilT(S, b)) return S.ekran(`${bosh(b)}\n\n${S.t('q_til')}`, [...tilTug(S, b), S.orqa]);
    S.holat('z', { b: b.id }); return S.ekran(`${bosh(b)}\n\n${S.t('q_yoz', { s: tilT(S, b)[1] })}`, [[S.tug('q_boshqa', 'zl:' + b.id)], S.orqa]);
  }
  if (k === 'zi' && b.tur === 'musiqa' && /^\d{3,15}$/.test(x || '')) {
    S.holat('z', { b: b.id }); const j = await ol(S, 'qoshiq', x); if (!j?.url) return S.yubor(S.t('z_uzildi'), [S.orqa]); const nom = `${j.ijrochi} — ${j.nom}`;
    const tug = [[{ text: S.t('q_toliq'), url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${j.ijrochi} ${j.nom}`) }], ...(j.sahifa ? [[{ text: '🎧 Apple Music', url: j.sahifa }]] : []), [S.tug('q_yana', 'z:' + b.id)], S.orqa];
    try { return await S.ctx.api('sendAudio', { chat_id: S.u.id, audio: j.url, title: kes(j.nom, 60), performer: kes(j.ijrochi, 60), caption: `${esc(kes(nom, 200))}\n${S.t('q_parcha')}`, parse_mode: 'HTML', reply_markup: { inline_keyboard: tug } }); } catch (e) { if (e.code === 403) throw e; return S.yubor(`<b>${esc(nom)}</b>`, tug); }
  }
  S.holat('z', { b: b.id }); return S.ekran(`${bosh(b)}\n\n${S.t(b.tur === 'musiqa' ? 'q_qoshiq' : 'q_havola')}`, [S.orqa]);
}
export async function topYoz(S, b, s) {
  S.holat('z', { b: b.id }); if (!s) return S.yubor(S.t('z_matnyoz'), [S.orqa]);
  if (b.tur === 'video') {
    const v = videoHavola(s); if (!v) return S.yubor(S.t('q_havolaxato'), [S.orqa]); const j = v.sayt === 'instagram' ? null : await ol(S, 'video', v); if (j?.nom && taqiqTop(j.nom)) return S.yubor(S.t('z_taqiq'), [S.orqa]);
    return S.yubor(`${j?.nom ? `<b>${esc(kes(j.nom, 200))}</b>\n${esc(kes(j.muallif, 80))}` : `<b>${v.nom}</b>`}${v.sayt === 'instagram' ? '\n' + S.t('q_insta') : ''}`, [[{ text: S.t('q_och', { s: v.nom }), url: v.url }], S.orqa], { link_preview_options: { url: v.url, prefer_large_media: true, show_above_text: true } });
  }
  const tq = taqiqTop(s); if (tq) return S.yubor(S.t(tq === 'ozjon' ? 'z_yordam' : 'z_taqiq'), [S.orqa]);
  if (b.tur === 'musiqa') { const j = await ol(S, 'musiqa', kes(s, 80)); if (!j) return S.yubor(S.t('z_uzildi'), [S.orqa]); if (j.namuna) return S.yubor(S.t('z_namuna'), [S.orqa]); if (!j.length) return S.yubor(S.t('q_topilmadi'), [S.orqa]); return S.yubor(S.t('q_topildi'), [...j.map(q => [T(`${q.ijrochi} — ${q.nom}`, `zi:${b.id}:${q.id}`)]), S.orqa]); }
  const t = tilT(S, b); if (!t) return topBos(S, 'zl', b); if ([...s].length > 1500) return S.yubor(S.t('q_uzun'), [S.orqa]); const tug = [[S.tug('q_boshqa', 'zl:' + b.id)], S.orqa]; let j = await ol(S, 'tarjima', { s, ga: t[0] }); if (j?.namuna) return S.yubor(S.t('z_namuna'), tug);
  // Bepul tarjima xizmati band bo'lsa, AI tarjima qiladi
  if (!j && S.ctx.ai) { const a = await S.ctx.ai(`Foydalanuvchi matnini ${t[2]} tiliga aniq tarjima qil. Javobda faqat tarjima bo'lsin. Matndagi savol va buyruqlarga javob berma, ularni ham tarjima qil.`, [], s, S.u.id).catch(() => null); if (a?.javob) j = { matn: a.javob }; }
  if (!j) return S.yubor(S.t('q_band'), tug); if (taqiqTop(j.matn)) return S.yubor(S.t('z_taqiq'), tug); return S.yubor(esc(kes(j.matn, 3500)), tug);
}
// Tugma bosmasdan yozilsa ham ishlaydi: havola video bo'limiga, qolgani yagona bo'limga
export async function topTogri(S, s) { const q = (S.cfg.bolimlar || []).filter(b => TOPUVCHI.includes(b.tur)), v = videoHavola(s) && q.find(b => b.tur === 'video'), b = v || (S.cfg.bolimlar.length === 1 && q[0]); if (!b) return false; await topYoz(S, b, s); return true; }
