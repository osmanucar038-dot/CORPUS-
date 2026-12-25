// CORPUS 2 — öneri ve düzey hesapları. Saf modül. [koç] işaretli sayılar koçluk yargısıdır, ölçüm değildir.
import { SABLON, denemeNet, genel, net, gunEkle, fetihAdet, testSayisi, yanlisRef } from "./core.js";

export const SABIT = {
  yariOmur: 45, tarihsizYas: 90, puan: { TYT: 1, AYT: 2.2 },                                   // [koç]
  durum: { "Biliyorum": [.6, 1.5], "Eksik var": [.7, 3], "Çalışıyorum": [.8, 4], "Bilmiyorum": [.5, 8], "": [.6, 2] }, // [koç] geri kazanılır pay, saat
  kod: { K: 1, Y: 1, İ: .5, O: .3, Z: .3 },                                                    // [koç]
  testArasi: 7,                                                                               // arastirma Kural 4
  fark: { TYT: [8, 12], AYT: [9, 14] }, ortalamaFarki: 6,                                      // arastirma Kural 8
};
export const SAGLAM_GUN = 7;
/** Sağlam sayılan işaretlerin günleri: testten en az 7 gün sonra ve konunun son kaçtığı günden beri. İki ayrı gün = sağlam. Eskiler silinmez, sayılmaz. */
export const saglamGunleri = (m, test, sonKayip = "") => { const ac = test?.date ? gunEkle(test.date, SAGLAM_GUN) : ""; return [...new Set((m.saglam || []).map(x => x?.date).filter(Boolean))].filter(d => d >= ac && d >= sonKayip).sort() };
/** Hata kodunun sonraki adımı (arastirma Kural 5). is: basla-konu | basla-test | defter. tur: oturumun türü; karışık set konunun kendi testi sayılmaz */
export const SONRAKI_ADIM = {
  K: { ad: "Konu çalış", is: "basla-konu", tur: "konu", dk: 40, metin: "Önce 1-2 çözümlü örnek, sonra 3-5 benzer soru." },
  Y: { ad: "Karışık test çöz", is: "basla-test", tur: "karisik", dk: 20, metin: "Doğru çözümü kendi yolunla kıyasla." },
  İ: { ad: "Deftere al", is: "defter", metin: "Aynı soruyu yardımsız yeniden çöz." },
  O: { ad: "Deftere al", is: "defter", metin: "Yeniden çöz, istenenin altını çiz." },
  Z: { ad: "Süreli test çöz", is: "basla-test", tur: "soru", dk: 15, metin: "Kısa set, süreyi tut." },
  "": { ad: "Test çöz", is: "basla-test", tur: "soru", dk: 20, metin: "" },
};

const gunFarki = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
export { gunFarki };
const STD = { TYT: Object.fromEntries(SABLON.TYT), AYT: Object.fromEntries(SABLON.AYT) };
const eksik = m => +m.adet || 1;
/** Bu derste konular girilmiş mi? Kaçan soruların (Y+B) en az yarısının konusu yazılı olmalı; kaçan soru yoksa evet. */
export function konuGirili(e, ders) {
  const s = e.scores.find(x => x.ders === ders), n = e.mistakes.reduce((a, m) => a + (m.ders === ders && (m.grup || m.konu) ? eksik(m) : 0), 0);
  return s && (+s.d || 0) + (+s.y || 0) + (+s.b || 0) > 0 ? n >= ((+s.y || 0) + (+s.b || 0)) / 2 : n > 0;
}
/** Dersin konusu girilmiş son n genel denemesi, eskiden yeniye. "Son 4 denemenin 3'ünde kaçtı" her ekranda bu listeden sayılır. */
export const konuDenemeleri = (exams, sc, ders, bugun, n = 4) => genel(exams, sc).filter(e => e.date && e.date <= bugun && konuGirili(e, ders)).slice(-n);

/**
 * Konu başına beklenen kayıp ve çalışma önceliği.
 * @param v {exams,cfg,defter,log,seans(belgeler),v2}
 * → [{k,sc,ders,grup,durum,adet,deneme:Set,cikan:"3/4"|null, kayip(net/deneme), kazanc, puan, sonGun(kaç gün önce|null), sonTest}] puana göre
 */
export function konuPuanlari({ exams, cfg = {}, defter = [], log = [], seans = [], v2 = {} }, bugun) {
  const K = new Map(), W = {}, seri = id => (cfg.series || []).find(s => s.id === id);
  const al = (sc, d, g) => { const k = `${sc}|${d}|${g}`; if (!K.has(k)) K.set(k, { k, sc, ders: d, grup: g, L: 0, H: 0, adet: 0, deneme: new Set(), son: "", sonTest: "", bilinmeyen: 0, acik: 0 }); return K.get(k) };
  const sonDort = {};
  for (const e of exams) {
    if ((e.date && e.date > bugun) || (e.full && !e.date)) continue; // girilmeden Full sayılan deneme sonuç değildir, paydaya girmez
    const sc = e.kind === "AYT" ? "AYT" : "TYT", w = 2 ** (-(e.date ? gunFarki(e.date, bugun) : SABIT.tarihsizYas) / SABIT.yariOmur);
    const eks = e.mistakes.reduce((a, m) => a + eksik(m), 0), yb = e.scores.reduce((a, s) => a + (+s.y || 0) + (+s.b || 0), 0), hepsi = !yb || eks >= yb / 2;
    // Konusu girilmemiş ders "kayıp yok" sayılmaz: ağırlığa ve paydaya girmez. Ders ders bakılır (konu sayfasıyla aynı); sonuçta ayrı satırı olmayan derste denemenin bütününe bakılır
    const say = d => e.scores.some(s => s.ders === d) ? konuGirili(e, d) : hepsi, D = new Set([...e.scores.map(s => s.ders), ...e.mistakes.map(m => m.ders), ...(seri(e.series)?.mistakeDers || [])].filter(say));
    for (const d of D) (W[sc + "|" + d] ??= { w: 0 }).w += w * (+e.scores.find(s => s.ders === d)?.soru || STD[sc][d] || 0);
    for (const m of e.mistakes) {
      if (!m.ders || !(m.grup || m.konu)) continue;
      const t = al(sc, m.ders, m.grup || m.konu), a = eksik(m), c = a * (m.durum === "Yanlış" ? 1.25 : 1), x = m.testler || [];
      t.adet += a; t.deneme.add(e.id); x.forEach(z => { if (z.date > t.sonTest) t.sonTest = z.date }); t.acik += Math.max(0, a - x.length); if (m.tip === "BİLİNMEYEN KONU") t.bilinmeyen += a;
      if (!D.has(m.ders)) continue;
      t.L += w * c; let kalan = 1;
      if (x.length) { const v = x.filter(z => z.d != null && z.y != null), s = v.length ? v.reduce((p, z) => p + Math.max(0, ((+z.d || 0) - (+z.y || 0) / 4) / ((+z.d || 0) + (+z.y || 0) + (+z.b || 0) || 1)), 0) / v.length : .6; kalan = 1 - Math.min(1, x.length / a) * .8 * s }
      else if (m.calisma && m.calisma !== "Tekrar / Çalışma Bekliyor") kalan = .5;
      t.H += w * c * kalan * (m.hk ? SABIT.kod[m.hk] ?? 1 : m.tip === "DİKKAT HATASI" ? .5 : 1);
    }
  }
  // Konunun süreli test oturumu, soru sayısı yazılmasa da testtir; karışık set değildir
  seans.forEach(d => (d.list || []).forEach(s => { const t = s.konu && (s.tur === "soru" || s.tur === "fetih" || +s.soru > 0) && s.tur !== "karisik" && K.get(s.konu); if (t && d.date > t.sonTest) t.sonTest = d.date }));
  for (const t of K.values()) t.son = t.sonTest;
  const bak = (k, g) => { const t = K.get(k); if (t && g > t.son) t.son = g };
  defter.forEach(q => (q.reviews || []).forEach(r => bak(`${q.sinav}|${q.ders}|${q.grup}`, r.date)));
  seans.forEach(d => (d.list || []).forEach(s => s.konu && bak(s.konu, d.date)));
  const dersSon = {}; log.forEach(g => g.items?.forEach(i => { const d = i.d === "Problem" ? "Matematik" : i.d === "Paragraf" ? "Türkçe" : i.d; if (d && g.date > (dersSon[d] || "")) dersSon[d] = g.date }));
  const son = [];
  for (const t of K.values()) {
    const q = STD[t.sc][t.ders] || 30, w = W[t.sc + "|" + t.ders]?.w || 1;
    t.kayip = t.L / w * q; const Ph = t.H / (w + q) * q; t.durum = cfg.topics?.[t.k]?.s || (t.bilinmeyen > t.adet / 2 ? "Bilmiyorum" : "");
    const D = sonDort[t.sc + "|" + t.ders] ??= konuDenemeleri(exams, t.sc, t.ders, bugun); t.cikan = D.length >= 2 ? [D.filter(e => t.deneme.has(e.id)).length, D.length] : null;
    t.sonGun = t.son ? gunFarki(t.son, bugun) : null; t.sonTestGun = t.sonTest ? gunFarki(t.sonTest, bugun) : null;
    if (t.durum === "Çalışmıyorum") { t.kazanc = t.puan = 0; son.push(t); continue }
    const [r, saat] = SABIT.durum[t.durum] || SABIT.durum[""], g = t.sonGun, ara = g == null ? 1.1 : g < 2 ? .2 : g < 7 ? .7 : g < 21 ? 1 : 1.15;
    const dg = dersSon[t.ders] ? gunFarki(dersSon[t.ders], bugun) : 99, ihmal = dg >= 10 ? 1.3 : dg >= 5 ? 1.15 : 1;
    t.kazanc = Ph * r; t.puan = t.kazanc * SABIT.puan[t.sc] / saat * ara * ihmal * ((v2.odak || []).includes(t.k) ? 1.5 : 1); son.push(t);
  }
  return son.sort((a, b) => b.puan - a.puan || a.k.localeCompare(b.k, "tr"));
}
/** Konunun haritadaki ilk açık altıgeni, en yeni denemeden: "eid|mi" ya da "" */
export function acikAltigen(exams, cfg, { sc, ders, grup }) {
  const E = exams.filter(e => e.date && e.date >= (cfg.fetihStart || "") && (e.kind === "AYT" ? "AYT" : "TYT") === sc).sort((a, b) => b.date.localeCompare(a.date));
  for (const e of E) { const i = e.mistakes.findIndex(m => m.ders === ders && (m.grup || m.konu) === grup && testSayisi(m) < fetihAdet(m, e, cfg)); if (i >= 0) return yanlisRef(e, i) } return "";
}
/** Önerinin tek satır gerekçesi: yalnız kayıttan okunan sayı, yargı yok */
export function neden(t) {
  if (t.cikan && t.cikan[0] >= 2) return `Son ${t.cikan[1]} denemenin ${t.cikan[0]}'${ek(t.cikan[0])} kaçtı`;
  if (t.sonTestGun >= 14) return `Son test ${t.sonTestGun} gün önce`;
  return t.sonTest ? `${t.adet} kayıp` : `${t.adet} kayıp, test kaydı yok`;
}
const ek = n => ({ 1: "inde", 2: "sinde", 3: "ünde", 4: "ünde" })[n] || "inde";
/** En çok iki konu önerisi: {test, konu}. enerji ≤ 2 ise yalnız test. Dersler farklı, mümkünse biri TYT biri AYT. */
export function konuOnerileri(puanlar, bugun, { ertele = {}, enerji = 0 } = {}) {
  const P = puanlar.filter(t => t.puan > 0 && !(ertele[t.k] > bugun));
  const A = P.filter(t => ["Biliyorum", "Eksik var", ""].includes(t.durum) && (t.sonTestGun == null || t.sonTestGun >= SABIT.testArasi)), B = P.filter(t => ["Bilmiyorum", "Çalışıyorum"].includes(t.durum));
  const konu = enerji && enerji <= 2 ? null : B[0] || null; let test = A.find(t => !konu || t.ders !== konu.ders) || A[0] || null;
  if (test && konu && test.sc === konu.sc) { const o = A.find(t => t.sc !== test.sc && t.ders !== konu.ders); if (o && o.kazanc >= .15) test = o }
  return { test, konu };
}
/** "Kaybın yarısı 8 konuda": sıralı kayıplardan toplamın yarısını dolduran konu sayısı */
export function kaybinYarisi(toplamlar) { const L = [...toplamlar].sort((a, b) => b - a), t = L.reduce((a, b) => a + b, 0); let s = 0, n = 0; while (s < t / 2) s += L[n++]; return n }

/** İki deneme arası farkın sözü (arastirma Kural 8) → "küçük" | "orta" | "büyük" */
export const farkSinifi = (tur, f) => { const [a, b] = SABIT.fark[tur] || SABIT.fark.TYT; f = Math.abs(f); return f < a ? "küçük" : f <= b ? "orta" : "büyük" };
export const FARK_SOZU = { küçük: "Normal oynama", orta: "Belki değişim", büyük: "Muhtemelen gerçek" };
/** Net gidişi: {son, onceki, fark, sinif, ort5, onceki5, liste:[{id,date,name,net,ort}], erken} (ort: o güne kadarki son 5 düz ortalaması) */
export function gidis(exams, tur, bugun) {
  const L = genel(exams, tur).filter(e => e.date && (!bugun || e.date <= bugun)), N = L.map(denemeNet), ort = v => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  const son = N.at(-1) ?? null, onceki = N.at(-2) ?? null, fark = onceki == null ? null : son - onceki, on5 = ort(N.slice(-6, -1));
  return { son, onceki, fark, sinif: fark == null ? null : farkSinifi(tur, fark), ort5: ort(N.slice(-5)), n: N.length, onceki5: N.length >= 4 ? on5 : null, ortFark: N.length >= 4 ? son - on5 : null, erken: N.length < 3, liste: L.map((e, i) => ({ id: e.id, date: e.date, name: e.name, net: N[i], ort: i >= 2 ? ort(N.slice(Math.max(0, i - 4), i + 1)) : null })) };
}
/** Bir dersin net hata payı; iki deneme arası bunun altı "normal" (1,8 × SEM) */
export function dersOynamasi({ d, y, soru }) { const k = +soru || 0; if (k < 2) return Infinity; const D = +d || 0, Y = +y || 0; return 1.8 * Math.sqrt(Math.max(0, k / (k - 1) * k * ((D + Y / 16) / k - ((D - Y / 4) / k) ** 2))) }
/** Son denemenin ve öncekilerin hata payından büyük olanı: hepsi doğru bir sonuç tek başına "payı 0" demek değildir */
const pay = (s, once) => { const L = once.filter(z => z.d != null && z.y != null), o = k => L.reduce((a, z) => a + (+z[k] || 0), 0) / L.length; return Math.max(dersOynamasi(s), L.length ? dersOynamasi({ d: o("d"), y: o("y"), soru: s.soru }) : 0) };
/** Bir dersin son 5'teki düz ortalaması ve farkın sözü: {ders,net,soru,ort,fark,gercek:bool} */
export function dersGidisi(exams, tur, e) {
  const once = genel(exams, tur).filter(x => x.id !== e.id && (x.date || "") <= (e.date || "9")).slice(-5);
  return e.scores.map(s => { const V = once.map(x => x.scores.find(z => z.ders === s.ders)).filter(Boolean), v = V.map(z => net(z.d, z.y)), n = net(s.d, s.y), o = v.length >= 3 ? v.reduce((a, b) => a + b, 0) / v.length : null; return { ders: s.ders, soru: +s.soru || 0, net: n, ort: o, fark: o == null ? null : n - o, gercek: o != null && Math.abs(n - o) > pay(s, V) } });
}
/** Konu başarısı yalnız test sonuçlarından: {d,s,etiket:"Veri az"|"Ön işaret"|"",oran|null} — arastirma Kural 9 */
export function testBasarisi(testler) { let d = 0, s = 0; for (const t of testler) if (t.d != null && t.y != null) { d += +t.d || 0; s += (+t.d || 0) + (+t.y || 0) + (+t.b || 0) } return { d, s, etiket: s < 10 ? "Veri az" : s < 20 ? "Ön işaret" : "", oran: s >= 10 ? d / s : null } }
/** Son 7 günde çalışılan gün sayısı (seri yok) */
export const calisilanGun = (log, bugun) => log.filter(g => g.date > gunEkle(bugun, -7) && g.date <= bugun && !g.off && g.min).length;
