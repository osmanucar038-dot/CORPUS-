// CORPUS 2 — çalışma oturumu. Tek motor: plan tiki, ajanda satırı, toplam süre, seans kaydı ve Fetih testi aynı adımda yazılır, tek "Geri al" hepsini geri alır.
// Süre hep saatten hesaplanır (başlangıç damgası + duraklar), sayaçtan değil; kilit, yenileme ve başka cihaz sayıyı bozmaz.
import { db, v2, bugun, log as logAl, seans as seansAl, planlar as planAl } from "./ortak.js";
import { gunEkle, kimlik, planGetir, planIsaretle, testEkle, konuYaz, isSuresi } from "./core.js";
import { gunKur, gunKaydi, toplamSureMi } from "./ajanda-metin.js";

export const UZUN_DK = 240, KISA_MS = 60e3, VARSAYILAN_DK = 40;

/* ---------- saf hesap ---------- */
export const gecenMs = (s, t = Date.now()) => { const son = s.duraklar?.at(-1), bit = son && son[1] == null ? son[0] : t; return Math.max(0, bit - s.bas - (s.duraklar || []).reduce((a, [x, y]) => a + (y == null ? 0 : y - x), 0)) };
export const duruyor = s => !!s?.duraklar?.length && s.duraklar.at(-1)[1] == null;
/** Ekranda görünen bütün sayılar: {gecen, kalan, fazla, oran 0–1, bitis:Date, son1:bool (son dakika), saniye} */
export function sayilar(s, t = Date.now()) {
  const ms = gecenMs(s, t), kalanMs = s.hedefDk * 6e4 - ms;
  return { gecen: Math.floor(ms / 6e4), kalan: Math.max(0, Math.ceil(kalanMs / 6e4)), fazla: kalanMs < 0 ? Math.floor(-kalanMs / 6e4) : 0, bitti: kalanMs <= 0, oran: Math.min(1, ms / (s.hedefDk * 6e4)), bitis: new Date(t + Math.max(0, kalanMs)), son1: kalanMs > 0 && kalanMs <= 6e4, saniye: Math.max(0, Math.ceil(kalanMs / 1e3)) };
}
/** "(1.5 sa)" | "1 sa 30 dk" | "45 dk" → dakika | 0 */
export const metinDk = t => { const x = String(t || "").replace(/,/g, "."); const sa = /(\d+(?:\.\d+)?)\s*sa/.exec(x), dk = /(\d+)\s*dk/.exec(x); return Math.round((sa ? +sa[1] * 60 : 0) + (dk ? +dk[1] : 0)) };
/** Plan bloğunun dakikası; yazılmamışsa 0 */
export const blokDk = b => metinDk(isSuresi(b?.is || "")[1]);

// Plan adı → ajanda satırındaki yazım. Eski ayrıştırıcının tanıdığı biçimler.
const SATIR = { "Geometri": "Geo", "Problem": "Problem", "Türkçe / Paragraf": "Paragraf", "Türkçe": "Türkçe", "Dil bilgisi": "Türkçe", "Sosyal branş": "Sosyal", "Coğrafya": "Coğrafya", "Tarih": "Sosyal", "Felsefe": "Sosyal", "Din Kültürü": "Sosyal", "Matematik": "Mat", "Fizik": "Fizik", "Kimya": "Kim", "Biyoloji": "Bio" };
const satirAdi = (ders, sc) => { if (/^Branş/.test(ders)) return "Branş"; const m = /^(TYT|AYT) (.+)$/.exec(ders); if (m) return (m[1] === "AYT" ? "Ayt " : "Tyt ") + (SATIR[m[2]] || m[2]); const a = SATIR[ders]; if (!a) return ""; return ["Mat", "Fizik", "Kim", "Bio"].includes(a) ? (sc === "AYT" ? "Ayt " : "Tyt ") + a : a };
/** Oturumun ajanda satırı; "" ise yalnız toplam süre artar. n: {dk,soru,y,b} */
export function ajandaSatiri(s, n) {
  if (s.tur === "defter") return n.soru ? `${n.soru} Defter (${n.dk}dk)` : `Defter + ${n.dk}dk`;
  if (s.tur === "analiz") return `Deneme analizi + ${n.dk}dk`;
  const ad = satirAdi(s.ders, s.sc); if (!ad) return "";
  if (!n.soru) return `${ad} + ${n.dk}dk`;
  return `${n.soru} ${ad} (${[n.dk + "dk", n.y && n.y + "Y", n.b && n.b + "B"].filter(Boolean).join(" ")})`;
}
/** Günün kaydına satır ve süre ekler; toplam satırı hep sonda, "143 soru, 50 dk" satırı varsa o da artar. */
export function gunaEkle(kayit, gun, satir, { dk = 0, soru = 0, konu = false } = {}) {
  const eski = kayit?.lines || [], top = eski.filter(toplamSureMi).at(-1), min = (kayit?.min || 0) + dk;
  const L = eski.filter(x => !toplamSureMi(x)).map(x => { const m = /^(\s*)(\d+)(\s*soru\s*[,+]?\s*)(\d+)?/i.exec(x); if (!m || /tyt|ayt|deneme/i.test(x)) return x; return m[1] + (+m[2] + soru) + m[3] + (m[4] != null ? +m[4] + (konu ? dk : 0) : "") + x.slice(m[0].length) });
  if (satir) L.push(satir);
  if (min) L.push(`${Math.floor(min / 60)} Saat ${min % 60} Dakika${/\([^)]*\)\s*$/.exec(top || "")?.[0] ? " " + /\([^)]*\)\s*$/.exec(top)[0].trim() : ""}`); else if (top) L.push(top);
  return gunKaydi(gunKur(gun, L), kayit);
}

/* ---------- canlı oturum ---------- */
/**
 * Süren oturum ya da null.
 * {id, bas(ms), duraklar:[[ms,ms|null]], hedefDk, tur:"soru"|"konu"|"fetih"|"defter"|"brans"|"analiz", sc:"TYT"|"AYT"|"", ders, konu: "TYT|Fizik|Optik"|"", plan: blokId|"", gun, ref:"eid|mi"|""}
 */
export const aktif = () => v2().sayac || null;
// Depo yerel öncelikli ve kalıcıdır (IndexedDB + acil kayıt); ayrıca kopya tutulmaz. Geri alma yığınına girmez.
const koy = s => { db.toplu("", tx => tx.guncelle("meta", "v2", d => ({ ...d, sayac: s }), { taslak: {} }), { gecmissiz: true }); return s };
/** Başlatır. Süren oturum varsa null döner; önce sor: `X sürüyor. Bitirip geçilsin mi?` */
export function basla(o) {
  if (aktif()) return null;
  return koy({ id: "s" + kimlik(9), bas: Date.now(), duraklar: [], tur: "soru", sc: /^AYT/.test(o.ders) ? "AYT" : "TYT", konu: "", plan: "", ref: "", gun: bugun(), ...o, hedefDk: Math.max(1, Math.round(o.hedefDk || VARSAYILAN_DK)) });
}
const degis = f => { const s = aktif(); if (!s) return null; const c = structuredClone(s); f(c); return koy(c) };
export const duraklat = () => degis(s => { if (!duruyor(s)) s.duraklar.push([Date.now(), null]) });
export const surdur = () => degis(s => { if (duruyor(s)) s.duraklar.at(-1)[1] = Date.now() });
/** Hedef dakikayı değiştirir (+10 dk) */
export const hedefYap = dk => degis(s => { s.hedefDk = Math.max(1, Math.round(dk)) });
/** Unutulan başlangıcı düzeltir: geçen süre dk olur */
export const gecenYap = dk => degis(s => { s.bas -= dk * 6e4 - gecenMs(s) });
/** Yazmadan kapatır → önceki hal (geriKoy için) */
export const vazgec = () => { const s = aktif(); koy(null); return s };
export const geriKoy = s => koy(s);

/**
 * Oturumu yazar ve kapatır. n: {dk, soru|null, y|null, b|null, konuDurum?}
 * plan tiki + ajanda + seans + (fetih ise) test, tek adım. → {geri, satir} | {kisa:true} (1 dakikadan kısa, yazılmadı)
 */
export function bitir(s, n) {
  if (!n.dk) { koy(null); return { kisa: true } }
  const satir = ajandaSatiri(s, n), gun = s.gun || bugun(), soru = +n.soru || 0;
  const geri = db.toplu(etiketi(s), tx => {
    tx.yaz("log", gun, gunaEkle(tx.al("log", gun), gun, satir, { dk: n.dk, soru, konu: !soru }));
    tx.guncelle("seans", gun, d => ({ ...d, list: [...(d.list || []), { id: s.id, bas: new Date(s.bas).toISOString(), dk: n.dk, tur: s.tur, sc: s.sc, ders: s.ders, konu: s.konu || "", soru: n.soru ?? null, y: n.y ?? null, b: n.b ?? null, plan: s.plan || "", ref: s.ref || "" }] }), { taslak: { date: gun, list: [] } });
    if (s.plan) { const { auto, ...t } = planGetir(planAl(), gun, bugun()) || {}; if (t.blocks) tx.guncelle("plan", gun, p => planIsaretle(p, s.plan, true), { taslak: t }) }
    if (s.ref) { const [eid, mi] = ayirRef(s.ref); tx.guncelle("exams", eid, e => testEkle(e, mi, { date: bugun(), d: n.soru == null ? null : Math.max(0, soru - (+n.y || 0) - (+n.b || 0)), y: n.y ?? null, b: n.b ?? null })) }
    if (n.konuDurum && s.konu) tx.guncelle("meta", "config", c => konuYaz(c, s.konu, { s: n.konuDurum }, bugun()), { taslak: {} });
  });
  koy(null); return { geri, satir };
}
/** Süre tutmadan bitti: yalnız plan tiki. → geri alma kimliği */
export function planTiki(gun, blokId, done, etiket) { const { auto, ...t } = planGetir(planAl(), gun, bugun()) || {}; return t.blocks ? db.guncelle("plan", gun, p => planIsaretle(p, blokId, done), { taslak: t, etiket }) : null }
export const ayirRef = r => { const i = r.lastIndexOf("|"); return [r.slice(0, i), +r.slice(i + 1)] };
const etiketi = s => (s.konu ? s.konu.split("|")[2] : s.ders) + (s.tur === "fetih" ? " fethedildi" : " kaydedildi");

/**
 * Alışılmış soru sayısı: son 60 günde aynı dersin dakika başına soru ortancası × geçen süre, 5'e yuvarlanır. Veri yoksa null.
 * Yalnız SOLUK öneri olarak gösterilir; dokunulmadan kaydedilmez.
 */
export function soruOnerisi(s, dk) {
  if (s.tur === "fetih") return null; const g0 = gunEkle(bugun(), -60), H = [];
  seansAl().forEach(d => d.date >= g0 && d.list?.forEach(x => { if (x.ders === s.ders && x.soru && x.dk) H.push(x.soru / x.dk) }));
  if (H.length < 3) { const a = satirAdi(s.ders, s.sc).toLocaleLowerCase("tr"); logAl().forEach(d => d.date >= g0 && d.items.forEach(i => { const sr = i.sure || 0; if (a && i.soru && sr && i.raw.toLocaleLowerCase("tr").includes(a)) H.push(i.soru / sr) })) }
  if (H.length < 3) return null; H.sort((a, b) => a - b); return Math.max(5, Math.round(H[H.length >> 1] * dk / 5) * 5);
}
