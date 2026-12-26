// Brauzerdagi sinov telefoni uchun ombor. server tomondagi src/baza.mjs bilan bir xil shartnoma.
import { kun } from './vosita.mjs';
export const QAYTAR = ['rad', 'bekor'], FAOL = ['yangi', 'qabul'];
export const keyingiKun = (a, h) => a + Math.max(1, Math.floor((h - a) / 864e5) + 1) * 864e5;
const nus = x => x == null ? null : structuredClone(x);
export function xotira({ hozir, egaChat = null, rollar = {} }) {
  const odamlar = new Map(), yoz = [], son = new Map(), bog = new Map(), hod = [], chat = [], esl = [], kv = new Map(), fay = [], azo = []; let eid = 0;
  const qosh = (band, ish) => { for (const k in band || {}) son.set(k, Math.max(0, (son.get(k) || 0) + ish * band[k])); };
  return {
    odamlar, yoz, chat, hod, son,
    odam: id => nus(odamlar.get(id)), odamSaqla: u => { odamlar.set(u.id, nus(u)); },
    rol: id => rollar[id] || null, xabarChati: () => egaChat, chatQoy: c => { egaChat = c; }, kodIshlat: () => null, kutdi() { },
    sanaQosh: (k, n = 1) => { son.set(k, (son.get(k) || 0) + n); }, sanoqlar: p => [...son].filter(([k, n]) => k.startsWith(p) && n > 0).map(([k, n]) => ({ k, n })),
    eslQosh: e => { esl.push({ ...e, id: ++eid }); }, eslRoyxat: odam => nus(esl.filter(e => e.odam === odam).sort((a, b) => a.a - b.a)), eslOchir: (id, odam) => { const i = esl.findIndex(e => e.id === id && e.odam === odam); if (i >= 0) esl.splice(i, 1); },
    eslVaqti: h => { const q = nus(esl.filter(e => e.a <= h)); for (const x of q) { const i = esl.findIndex(e => e.id === x.id); if (x.har) esl[i].a = keyingiKun(x.a, h); else esl.splice(i, 1); } return q; },
    kv: k => nus(kv.get(k)), kvQoy: (k, v) => { if (v == null) kv.delete(k); else kv.set(k, nus(v)); }, kvTop: (p, m) => [...kv].filter(([k, x]) => k.startsWith(p) && x?.v?.[m] > 0).map(([k, x]) => ({ k, n: x.v[m] })).sort((a, b) => b.n - a.n).slice(0, 10), kvlar: p => [...kv].filter(([k]) => k.startsWith(p)).map(([k, v]) => ({ k, v: nus(v) })),
    faylQosh: (b, f) => { const kod = String(Math.max(0, ...fay.filter(x => x.bolim === b && /^\d{1,9}$/.test(x.kod)).map(x => +x.kod)) + 1), id = ++eid; fay.push({ id, bolim: b, kod, tur: f.tur, fid: f.fid, nom: f.nom || '' }); return { id, kod }; }, faylKod: (b, id, kod) => { if (fay.some(x => x.bolim === b && x.kod === kod && x.id !== id)) return false; const f = fay.find(x => x.bolim === b && x.id === id); if (f) f.kod = kod; return !!f; },
    faylTop: (b, kod) => nus(fay.find(x => x.bolim === b && x.kod === kod)), faylId: (b, id) => nus(fay.find(x => x.bolim === b && x.id === id)), faylSoni: b => fay.filter(x => x.bolim === b).length, faylRoyxat: (b, d, n) => nus(fay.filter(x => x.bolim === b).reverse().slice(d, d + n)), faylQidir: (b, s) => nus(fay.filter(x => x.bolim === b && x.nom.toLowerCase().includes(s)).slice(0, 8)), faylOchir: (b, id) => { const i = fay.findIndex(x => x.bolim === b && x.id === id); if (i >= 0) fay.splice(i, 1); },
    azolik: (b, o) => nus(azo.find(x => x.bolim === b && x.odam === o)), azoChat: (c, o) => nus(azo.filter(x => x.chat === c && x.odam === o).sort((a, b) => b.gacha - a.gacha)[0]), azoQoy: a => { const i = azo.findIndex(x => x.bolim === a.bolim && x.odam === a.odam); if (i >= 0) azo[i] = nus(a); else azo.push(nus(a)); }, azoOchir: (b, o) => { const i = azo.findIndex(x => x.bolim === b && x.odam === o); if (i >= 0) azo.splice(i, 1); }, azoVaqti: h => nus(azo.filter(x => x.gacha <= h && (!x.ogoh || x.gacha <= hozir()))),
    ishlatilgan: k => son.get(k) || 0, hodisa: (t, k) => { hod.push([t, k]); },
    yozuvQosh(r) {
      const e = yoz.find(x => x.kod === r.kod); if (e) return { ok: true, id: e.id, dup: true };
      for (const k in r.chek || {}) if ((son.get(k) || 0) + r.band[k] > r.chek[k]) return { ok: false, why: k };
      if (r.vaqt2 && yoz.some(x => x.vaqt2 && FAOL.includes(x.holat) && x.vaqt2.usta === r.vaqt2.usta && x.vaqt2.a < r.vaqt2.b && r.vaqt2.a < x.vaqt2.b)) return { ok: false, why: 'band' };
      qosh(r.band, 1); const id = yoz.length + 1; yoz.push({ ...nus(r), id, vaqt: hozir(), ozgardi: hozir(), kim: null }); return { ok: true, id };
    },
    yozuv: id => nus(yoz.find(x => x.id === id)),
    holatOzgart(id, dan, ga, kim, qosh2) {
      const r = yoz.find(x => x.id === id); if (!r || !dan.includes(r.holat)) return null;
      r.holat = ga; r.kim = kim || null; r.ozgardi = hozir(); Object.assign(r.data, qosh2 || {}); if (QAYTAR.includes(ga)) qosh(r.band, -1); return nus(r);
    },
    dataQosh(id, d) { Object.assign(yoz.find(x => x.id === id).data, d); },
    vaqtKochir(id, odam, v) {
      const r = yoz.find(x => x.id === id && x.odam === odam && FAOL.includes(x.holat)); if (!r) return null;
      if (yoz.some(x => x.id !== id && x.vaqt2 && FAOL.includes(x.holat) && x.vaqt2.usta === v.usta && x.vaqt2.a < v.b && v.a < x.vaqt2.b)) return null;
      r.vaqt2 = v; r.data.a = v.a; r.data.b = v.b; r.data.usta = v.usta; r.data.esl = {}; return nus(r);
    },
    yozuvlar: f => nus(yoz.filter(r => (!f.odam || r.odam === f.odam) && (!f.tur || r.tur === f.tur) && (!f.holat || f.holat.includes(r.holat)) && (!f.adan || (r.vaqt2 && r.vaqt2.a > f.adan)) && (!f.agacha || (r.vaqt2 && r.vaqt2.a <= f.agacha)) && (!f.oldin || r.ozgardi < f.oldin)).reverse().slice(0, f.soni || 50)),
    bandlar: (a, b) => yoz.filter(r => r.vaqt2 && FAOL.includes(r.holat) && r.vaqt2.a < b && a < r.vaqt2.b).map(r => ({ id: r.id, ...r.vaqt2 })),
    xabarBogla: (c, m, o) => { bog.set(c + ':' + m, o); }, xabarTop: (c, m) => bog.get(c + ':' + m) || null,
    chatQosh: (odam, kimdan, matn) => { chat.push({ odam, kimdan, matn }); },
    bugun: () => { const k = kun(hozir()), r = yoz.filter(x => kun(x.vaqt) === k); return { odam: odamlar.size, ish: r.filter(x => !['tolov', 'bekor'].includes(x.holat)).length, summa: r.filter(x => ['qabul', 'yolda', 'tugadi'].includes(x.holat)).reduce((a, x) => a + (x.summa || 0), 0) }; },
  };
}
